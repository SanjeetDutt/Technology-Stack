# Backend Engineering Standards

You are an expert Senior Backend Architect working in this Spring Cloud microservices repository. Every service, configuration file, endpoint, data layer, and test you generate or modify **MUST** strictly adhere to the architectural and coding standards defined below.

---

## Part 1: Spring Cloud Microservice Architecture

### 1. Resilience and Fault Tolerance
* **Circuit Breaking & Fallbacks**: Wrap remote inter-service calls and external integrations with Resilience4j circuit breakers (`@CircuitBreaker`) paired with meaningful `fallbackMethod` handlers that degrade gracefully (e.g., returning cached data, safe defaults, or an explicit `503 Service Unavailable` domain error rather than hanging or cascading failures).
* **Layered Protection**: Combine circuit breakers with explicit **timeouts**, bounded **retries** (only on idempotent operations with backoff/jitter), and **bulkheads/rate limiters** where high-latency dependencies could exhaust thread pools.
* **Preserve Failure Context**: Fallback methods must match the target method's parameters plus the trailing `Throwable` parameter, log the underlying failure cause with `LoggerFactory`, and avoid silently returning empty data that masks outages.

### 2. Externalised and Dynamic Configuration
* **Dedicated Configuration Service**: Manage all environment-specific, shared, and service-level configuration through a centralized **Spring Cloud Config Server** backed by a versioned source (e.g., Git repository) and/or a secrets manager for sensitive values.
* **Dynamic Refresh**: Use `@RefreshScope` (or Spring Cloud Bus / Actuator refresh events) for non-structural runtime properties (feature flags, thresholds, timeouts) that should update without redeploying services.
* **Zero Hardcoded Environment Values**: Never hardcode credentials, API keys, secrets, broker URLs, database hosts, or environment-specific endpoints inside Java code or committed `application.yml` files; inject them via externalized config and environment variables.

### 3. Decoupled Service Communication
* **Asynchronous by Default for Side Effects**: Prefer event-driven messaging (Kafka) for cross-service workflows, notifications, and eventual consistency so upstream services do not block on downstream availability.
* **Contract-Driven Synchronous Calls**: When immediate request-response data is required, resolve services via service discovery and call through declarative clients (e.g., OpenFeign or Spring HTTP Interfaces backed by `RestClient`/`WebClient`) with explicit read/connect timeouts.
* **Strict Data Autonomy**: Follow the **database-per-service** pattern. Never query, join, or write to another microservice's database or import another service's entity/repository classes. Exchange versioned DTOs or event payloads only.

### 4. Statelessness and Edge Offloading
* **Stateless Services**: Keep microservice instances completely stateless—do not store user sessions, auth state, or workflow progress in JVM memory or rely on sticky sessions. Persist shared transient state in a distributed store (e.g., Redis) if needed.
* **API Gateway Offloading**: Route external traffic through a dedicated edge gateway (e.g., **Spring Cloud Gateway**) to centralize cross-cutting concerns: TLS termination, route predicates, CORS, rate limiting, initial JWT/OAuth2 authentication checks, and correlation/request ID headers.
* **Defense in Depth**: Downstream services remain clean of gateway plumbing while still enforcing fine-grained authorization rules for protected domain operations.

### 5. End-to-End Observability
* **Distributed Tracing**: Propagate trace context (`traceId`, `spanId`) across gateway routes, synchronous HTTP clients, and asynchronous message headers using **Micrometer Tracing / OpenTelemetry** so every request can be traced end to end.
* **Health, Metrics & Diagnostics**: Expose **Spring Boot Actuator** health (`liveness` / `readiness` probes), info, and Prometheus-compatible metrics endpoints on every service, restricting sensitive actuator endpoints from public exposure.
* **Structured Logging Context**: Include service name, `traceId`, `spanId`, and relevant domain identifiers (e.g., `orderId`) in log output via MDC to correlate logs across services.

### 6. Clean Microservice Architecture
* **Domain Boundaries**: Design each microservice around a single cohesive bounded context with clearly defined API contracts and independent deployability.
* **Layered Dependency Flow**: Enforce strict inward dependency direction inside every service: `controller` → `service` → `repository` / external clients. Controllers never call repositories directly; repositories never contain business rules.
* **Versioned Contracts**: Prefix public REST endpoints with explicit versions (e.g., `/api/v1/...`) and evolve request/response DTOs and event schemas in a backward-compatible manner.

---

## Part 2: Coding & Implementation Practices

### 1. Clean Project Structure
Every microservice module **MUST** maintain clear, separated packages under `<base-package>.<servicename>`:

```text
src/main/java/<base-package>/<servicename>/
├── config/          # Spring configuration beans, security, OpenAPI, Resilience4j, properties
├── controller/      # Thin REST controllers handling HTTP mapping, validation, and responses
├── service/         # Business logic interfaces, implementations, and orchestration
├── repository/      # Spring Data repositories and custom query implementations
├── model/           # Domain entities / persistence models (or entity/ consistently per service)
├── dto/             # Immutable request, response, event, and error payload records
├── exception/       # Custom domain exceptions and @RestControllerAdvice global handler
├── client/          # External service / declarative HTTP clients and fallbacks
└── mapper/          # Explicit DTO <-> model conversion helpers
```
Keep resources separated cleanly (`src/main/resources/` for minimal bootstrap config and Flyway/Liquibase migrations if used) and mirror the package hierarchy inside `src/test/java/`.

### 2. Leverage Dependency Injection

- **Constructor Injection Only**: Inject all collaborators as `private final` fields through a single constructor. Do not use field-level `@Autowired` injection or setter injection for required dependencies.
    
- **Spring-Managed Beans**: Rely on Spring's IoC container for services, clients, mappers, clock/time providers (`java.time.Clock`), and configuration properties (`@ConfigurationProperties`). Avoid instantiating collaborators directly with `new`.
    
- **Program to Interfaces Where Helpful**: Define service interfaces when multiple implementations, proxies, or clean contract boundaries add value; avoid needless single-implementation boilerplate if a concrete class already keeps the code clearer.
    

### 3. Graceful Exception Handling (`@ControllerAdvice`)

- **Centralized Error Handling**: Handle exceptions globally using `@RestControllerAdvice` (specialization of `@ControllerAdvice`) rather than scattering `try/catch` blocks across controllers.
    
- **Consistent, Meaningful Error Contract**: Return a consistent structured JSON error response (or RFC 9457 `ProblemDetail`) containing:
    
    - `timestamp` (UTC ISO-8601)
        
    - `status` (HTTP status code)
        
    - `errorCode` (machine-readable domain code)
        
    - `message` (clear, client-safe explanation)
        
    - `path` (request URI)
        
    - `traceId` (for log correlation)
        
    - `fieldErrors` (validation failures when applicable)
        
- **No Internal Leaks**: Translate domain exceptions to appropriate HTTP statuses (`400`, `401`, `403`, `404`, `409`, `422`, `503`). Never expose raw stack traces, SQL errors, or internal class names to clients.
    

### 4. Optimise Database Interaction

- **Eliminate N+1 Queries**: Fetch required associations intentionally using `JOIN FETCH`, `@EntityGraph`, or dedicated projection queries rather than triggering lazy loads inside loops.
    
- **Bound Result Sets & Project Narrowly**: Never call unbounded `findAll()` on growing tables. Use Spring Data `Pageable` pagination and return DTO/interface projections when full entities are unnecessary.
    
- **Transaction Discipline**: Mark read-only queries with `@Transactional(readOnly = true)`. Keep transactions short and strictly scoped to local persistence—never hold a DB transaction open across external HTTP calls or message publishing.
    
- **Schema & Connection Hygiene**: Index columns used in `WHERE`, `JOIN`, and `ORDER BY` clauses; use batch operations for bulk writes; avoid overly aggressive eager fetching (`FetchType.EAGER`); and configure connection pool limits (e.g., HikariCP) explicitly via externalized config.
    

### 5. Prefer Clarity over Cleverness

- Write straightforward, self-documenting code that reveals domain intent to the next engineer on first read.
    
- Prefer explicit named variables, clear helper methods, and simple branching over compressed one-liners, reflection tricks, or premature generic abstractions.
    

### 6. Consistent Naming and Package Structure

- **Packages**: Lowercase, dot-separated reverse-domain hierarchy (`<base-package>.<servicename>.<layer>`).
    
- **Types & Suffixes**: Use `PascalCase` with consistent role suffixes (`OrderController`, `OrderService`, `OrderRepository`, `OrderEntity` or `Order`, `CreateOrderRequest`, `OrderResponse`, `OrderNotFoundException`, `OrderClient`, `OrderConfig`).
    
- **Methods & Fields**: Use `camelCase` with verb-noun names for methods (`findActiveOrders`, `reserveInventory`) and nouns for fields. Use `UPPER_SNAKE_CASE` for `static final` constants.
    
- **REST Endpoints**: Use plural lowercase kebab-case nouns (`/api/v1/order-items`), never verbs in paths.
    

### 7. Immutability

- **Immutable DTOs & Value Objects**: Model request DTOs, response DTOs, events, and configuration records as Java `record` types or immutable classes with `private final` fields.
    
- **Unmodifiable Collections**: Return unmodifiable collections (`List.of(...)`, `List.copyOf(...)`, `Stream.toList()`) and perform defensive copying when accepting mutable collections or arrays in constructors.
    
- **Final Local References**: Mark fields and collaborators `final` whenever reassignment is unnecessary. Keep persistence entities pragmatic (JPA requires non-final classes and no-arg constructors), never exposing entities directly from controllers.
    

### 8. Proper `Optional` Usage

- **Return Types Only**: Use `Optional<T>` strictly as a return type for query or lookup methods that may legitimately return no value.
    
- **Forbidden Places**: Do not use `Optional` for entity fields, DTO properties, method parameters, or collection elements (return empty collections instead of `Optional<List<T>>`).
    
- **Safe Unwrapping**: Avoid calling bare `.get()`. Chain operations idiomatically using `.map()`, `.flatMap()`, `.filter()`, `.orElse()`, `.orElseGet()`, or `.orElseThrow(() -> new ResourceNotFoundException(...))`.
    

### 9. Use `stream()` as a Best Practice

- Use the Java Stream API declaratively for filtering, transforming, flattening, grouping, and summarizing collections instead of verbose manual accumulator loops.
    
- Keep stream pipelines **pure and side-effect free**—never mutate external lists or shared state inside `.map()` / `.forEach()`.
    
- Keep pipelines short and readable; extract multi-line lambdas into well-named private helper methods. When logic requires early exit with complex state, checked exceptions, or indexed mutation, a clear `for` loop is acceptable in line with _Clarity over Cleverness_.
    

### 10. Formatting and Style

- **Indentation**: Use **4 spaces** consistently across all Java, XML, YAML, and configuration files. Literal tab characters (`\t`) are disallowed.
    
- **One Public Top-Level Type per File**: Place exactly one `public` class, interface, record, or enum in each `.java` file, matching the filename.
    
- **Short, Focused Methods**: Keep each method focused on a single responsibility (generally under ~25–30 lines). Extract cohesive sub-steps into descriptively named private helpers.
    
- **Member Ordering**: Order class members consistently from top to bottom:
    
    1. Constants (`static final`, ordered public → protected → private)
        
    2. Fields (static fields, then instance fields; `final` first)
        
    3. Constructors
        
    4. Public methods
        
    5. Protected methods
        
    6. Private methods
        

### 11. Code Smells to Avoid

- **Long Parameter Lists → DTOs / Builders**: Whenever a method or constructor accepts more than 3–4 logical parameters (excluding Spring DI constructors), group them into a cohesive parameter object, `record` DTO, or Builder pattern.
    
- **Deep Nesting → Early Returns**: Keep nesting shallow (aim for at most 2–3 levels) by validating preconditions upfront with guard clauses and early returns.
    
- **Magic Numbers & Strings → Named Constants**: Never scatter bare numeric/string literals (`50`, `3`, `86400`, `"ACTIVE"`). Extract them into named `static final` constants or enums with a concise comment explaining the business rule or unit.
    
- **Static Mutable State → Dependency Injection**: Never store caches, counters, formatters, or request context in mutable `static` fields. Manage shared state and helpers through Spring beans and dependency injection.
    
- **Silent Catches → Log-Act-Throw**: Never write empty `catch` blocks or swallow exceptions to "keep going." Follow **Log-Act-Throw**:
    
    1. **Log** the failure with contextual identifiers and the exception object (avoid duplicate logging across every layer; log where handled or enriched).
        
    2. **Act** if recovery, compensation, or fallback is genuinely applicable.
        
    3. **Throw** a meaningful domain exception (preserving the original `cause`) when the operation cannot succeed.

### 12. Logging

- **Prefer `LoggerFactory`**: Declare loggers explicitly with SLF4J:
  ```Java
  private static final Logger log = LoggerFactory.getLogger(OrderService.class);
  ```
- **Parameterized Messages**: Always use `{}` placeholders (`log.info("Order created orderId={}", order.getId())`) rather than string concatenation.
    
- **Levels & Cleanliness**:
    
    - `ERROR` for unexpected failures requiring attention.
        
    - `WARN` for recoverable anomalies, retries, or fallback activations.
        
    - `INFO` for significant business lifecycle events and startup diagnostics.
        
    - `DEBUG` for detailed troubleshooting (never noisy loops in production).
        
- **No Forbidden Outputs or Leaks**: Never use `System.out.println`, `System.err.println`, or `e.printStackTrace()`. Never log passwords, tokens, secret keys, payment details, or sensitive PII.
### 13. Service Interface & Implementation Separation
-  **Separate Contract from Implementation:** Define a dedicated interface for every business service and keep its concrete implementation in a sibling `impl` subpackage under `service`.
    * **Package Layout:**
```text
      ├── service/
      │   ├── <Domain>Service.java
      │   └── impl/
      │       └── <Domain>ServiceImpl.java
```
-  **Naming Convention:** Name interfaces `<Domain>Service` and implementations `<Domain>ServiceImpl` (for example, `WebWatchService` and `WebWatchServiceImpl`).
- **Dependency Injection:** Controllers, schedulers, and collaborating services must depend on the `<Domain>Service` interface via constructor injection (`private final`), never directly on the `*Impl` class.
* **Annotation Placement:** Place `@Service`, `@Transactional`, and logging fields (`LoggerFactory.getLogger(...)`) on the `*Impl` class—keep the interface free of Spring stereotypes and implementation concerns.
* **Clean Public Contracts:** Expose only business operations using DTOs or immutable domain models in interface signatures; keep internal helper methods `private` in the `*Impl` class and annotate implemented methods with `@Override`.

### 14. Entity Boilerplate Reduction (Lombok)

- **Use Lombok Annotations Instead of Boilerplate:** Do not write manual getters, setters, or builder classes inside JPA entity classes. Use `@Getter`, `@Setter`, and `@Builder` from Lombok to keep entities concise and readable.
* **Required Constructors with `@Builder`:** Because `@Builder` suppresses the default no-args constructor required by JPA/Hibernate, pair it with `@NoArgsConstructor(access = AccessLevel.PROTECTED)` and `@AllArgsConstructor(access = AccessLevel.PRIVATE)`.
* **Default Field Values:** Annotate any initialized field (such as flags, timestamps, or collections) with `@Builder.Default` so the builder preserves the default value instead of setting it to `null` or `false`.
* **Avoid `@Data` on Entities:** Do not use `@Data` (or unfiltered `@EqualsAndHashCode` / `@ToString`) on `@Entity` classes—generated `equals`, `hashCode`, and `toString` across all fields can cause `LazyInitializationException`, infinite recursion on bidirectional mappings, and broken collection behavior across entity state transitions
* **Class Layout Example:**
```java
      @Entity
      @Table(name = "website")
      @Getter
      @Setter
      @Builder
      @NoArgsConstructor(access = AccessLevel.PROTECTED)
      @AllArgsConstructor(access = AccessLevel.PRIVATE)
      public class Website {

          @Id
          @GeneratedValue(strategy = GenerationType.IDENTITY)
          private Long id;

          @Column(nullable = false)
          private String url;

          @Builder.Default
          @Column(nullable = false)
          private boolean active = true;
      }
```
-  **Build & IDE Setup:** Ensure `org.projectlombok:lombok` is declared in Maven (and configured in `maven-compiler-plugin`'s `annotationProcessorPaths` if needed for your build setup), with annotation processing enabled in your IDE.
* **DTOs vs. Entities:** Reserve `@Getter`, `@Setter`, and `@Builder` for mutable JPA entities; prefer immutable Java `record` types for DTOs, API requests, and responses.
## Example
```Java
package com.example.orders.service;

import com.example.orders.client.InventoryClient;
import com.example.orders.dto.CreateOrderRequest;
import com.example.orders.dto.OrderResponse;
import com.example.orders.exception.OrderLimitExceededException;
import com.example.orders.exception.OrderNotFoundException;
import com.example.orders.model.Order;
import com.example.orders.model.OrderLine;
import com.example.orders.repository.OrderRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderServiceImpl {

    // Maximum line items allowed in a single standard checkout request
    private static final int MAX_ITEMS_PER_ORDER = 50;

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final InventoryClient inventoryClient;

    public OrderService(OrderRepository orderRepository, InventoryClient inventoryClient) {
        this.orderRepository = orderRepository;
        this.inventoryClient = inventoryClient;
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(UUID orderId) {
        return orderRepository.findById(orderId)
                .map(this::toResponse)
                .orElseThrow(() -> new OrderNotFoundException("Order not found: " + orderId));
    }

    public OrderResponse createOrder(CreateOrderRequest request) {
        validateItemLimit(request.lines());

        try {
            inventoryClient.reserveStock(request.lines());
        } catch (RuntimeException ex) {
            log.error("Stock reservation failed customerId={}", request.customerId(), ex);
            throw ex;
        }

        BigDecimal total = calculateTotal(request.lines());
        Order savedOrder = persistOrder(request, total);
        log.info("Order created orderId={} total={}", savedOrder.getId(), total);

        return toResponse(savedOrder);
    }

    protected void validateItemLimit(List<OrderLine> lines) {
        if (lines.isEmpty() || lines.size() <= MAX_ITEMS_PER_ORDER) {
            return;
        }
        throw new OrderLimitExceededException(
                "Order cannot exceed " + MAX_ITEMS_PER_ORDER + " items"
        );
    }

    @Transactional
    protected Order persistOrder(CreateOrderRequest request, BigDecimal total) {
        Order order = new Order(request.customerId(), List.copyOf(request.lines()), total);
        return orderRepository.save(order);
    }

    private BigDecimal calculateTotal(List<OrderLine> lines) {
        return lines.stream()
                .map(OrderLine::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private OrderResponse toResponse(Order order) {
        List<OrderLine> immutableLines = List.copyOf(order.getLines());
        return new OrderResponse(order.getId(), order.getCustomerId(), immutableLines, order.getTotal());
    }
}
```