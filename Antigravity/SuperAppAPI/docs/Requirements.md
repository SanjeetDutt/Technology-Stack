# System Requirements Specification

**Project:** SuperAppAPI Microservices Platform  
**Architecture Style:** Spring Cloud Microservices (Stateless, Edge-Offloaded, Database-per-Service)  
**Compliance Baseline:** `GEMINI.md` Backend Engineering Standards 

---

## 1. System Overview & Service Catalog

The platform consists of independently deployable Spring Boot/Spring Cloud microservices as follows. External clients communicate exclusively through the **API Gateway Service**, which routes requests via the **Discovery Service**, while the Configuration Service centralizes all configuration.

| Service ID             | Responsibility                                                       | Public Route Prefix                     | Requirement Notes         |
| ---------------------- | -------------------------------------------------------------------- | --------------------------------------- | ------------------------- |
| `discovery-service`    | Centralized Eureka service registry for service-to-service lookup    | Internal only (not exposed via Gateway) | [[Discovery Service]]     |
| `config-service`       | Centralized externalized configuration server for all microservices  | Internal only (not exposed via Gateway) | [[Configuration Service]] |
| `api-gateway-service`  | Edge router, CORS validation, distributed rate limiting, future auth | `/` (edge entry point)                  | [[API Gateway]]           |
| `webwatch-service`     | Monitors tracked websites and stores/serves crawl history            | `/api/v1/web-watch/*`                   | [[Web Watch Service]]     |
| `notification-service` | Reserved for future alerting/notification workflows                  | `/api/v1/notification/*`                | [[Notification Service]]  |

---
## 2. Module Structure (`common for all services`)
All microservices live under the `modules/` directory and follow this common module structure:
```text
modules/
└── webwatch-service/
    └── src/
    ├── main/
    │   ├── java/<base-package>/webwatch/
    │   │   ├── config/          # OpenApiConfig (Swagger), Jackson/UTC, Resilience4j, properties, Clock
    │   │   ├── controller/      # WebsiteController (thin HTTP layer, validation)
    │   │   ├── service/         # WebsiteService (business logic, transactions)
    │   │   ├── repository/      # WebsiteRepository, CrawlHistoryRepository, projections
    │   │   ├── model/           # Website, CrawlHistory, CrawlStatus JPA entities
    │   │   ├── dto/             # Immutable Java records (WebsiteSummaryResponse, ErrorResponse)
    │   │   ├── exception/       # Domain exceptions & @RestControllerAdvice global handler
    │   │   └── mapper/          # Explicit projection/entity -> DTO mapping helpers
    │   └── resources/
    │       ├── application.yml  # Minimal bootstrap pointing to config-service & Eureka
    │       └── db/migration/    # Flyway versioned SQL migrations
    │           ├── V1__create_webwatch_schema.sql
    │           └── V2__seed_crawl_status.sql
    └── test/
        └── java/<base-package>/webwatch/
            └── ...              # Mirrors main package hierarchy
```

---
## 3. Cross-Cutting Standards & Quality Gates (`GEMINI.md` Compliance)
All five services must follow these shared implementation rules:

1. **Dependency Injection:** Constructor injection only with `private final` collaborator fields; no field-level `@Autowired`.

2. **Immutability:** Define API DTOs, error payloads, and config records as Java `record` types; return unmodifiable collections (`List.of(...)`, `Stream.toList()`). Never expose JPA `@Entity` classes directly from controllers.

3. **`Optional` & Streams:** Use `Optional<T>` strictly as method return types (never as fields, DTO properties, or parameters); use `stream()` cleanly for pure projections and mappings without side effects.

4. **Formatting & Code Structure:**

    * **4 spaces** consistently across Java, SQL, XML, and YAML (no literal tabs).

    * One `public` top-level type per `.java` file.

    * Keep methods short and focused (~25–30 lines max).

    * Member ordering: constants → fields → constructors → public methods → protected methods → private methods.

5. **Code Smells Avoided:** Replace long parameter lists with DTOs/builders, use early returns to keep nesting shallow, extract magic numbers/strings (e.g., `deleted_at` sentinel if used, default rate limits, column lengths, status strings) into named `static final` constants or enums, forbid static mutable state, and handle exceptions via **Log-Act-Throw**.

6. **Logging & Observability:** Use SLF4J `LoggerFactory.getLogger(...)` with parameterized `{}` messages (no `System.out.println` or `printStackTrace()`). Propagate `traceId`/`spanId` via Micrometer Tracing / OpenTelemetry and include MDC fields in structured logs. Expose Actuator `health` (`liveness`/`readiness`), `info`, and Prometheus metrics.

7. **Resilience:** Wrap gateway routes and any future inter-service clients with Resilience4j `@CircuitBreaker`, explicit read/connect timeouts, and meaningful fallback handlers that log the underlying `Throwable`.

8. **API Documentation (Swagger / OpenAPI):**

    * Every microservice **MUST** include `springdoc-openapi` with a dedicated `OpenApiConfig` bean in `config/` defining service title, semantic API version, description, and server metadata (externalized via `config-service`).

    * Annotate public controllers and DTO `record` types cleanly (`@Tag`, `@Operation`, `@ApiResponses`, `@Schema`) with accurate status codes, nullability, and realistic examples.

    * Aggregate downstream OpenAPI specs (`/v3/api-docs`) through **API Gateway Service** for a single unified Swagger UI during development and testing.

    * Control exposure using externalized flags (`springdoc.api-docs.enabled`, `springdoc.swagger-ui.enabled`) managed in `config-service` so documentation is readily accessible in `dev`/`staging` and restricted or disabled on public production edges.

    * Reserve an OpenAPI security scheme definition (e.g., Bearer JWT) ready to activate when Gateway authentication is added.

9. **Database Migrations (Flyway):**

    * Use **Flyway** across every microservice that owns a database (active immediately in `webwatch-service`; pre-wired for future tables in `notification-service`).

    * Store scripts under `src/main/resources/db/migration/` using strict `V<version>__<snake_case_description>.sql` naming (e.g., `V1__create_webwatch_schema.sql`, `V2__seed_crawl_status.sql`).

    * Treat applied migrations as **immutable**—never edit previously executed version files; add a new incremented migration for any schema or seed update.

    * Configure `spring.jpa.hibernate.ddl-auto=validate` and keep Flyway baseline/checksum validation enabled (`spring.flyway.validate-on-migrate=true`) via `config-service`.

    * Exclude production-unsafe destructive flags (`clean-disabled: true`) in all shared/production profiles.

10. **Testing Requirements:**

    * Unit tests covering `WebsiteService` business logic, edge cases (no crawl history, paused sites, soft-deleted exclusion, tie-breaking on `run_at`), and DTO mappers.

    * Controller slice tests (`@WebMvcTest`) verifying `GET /api/v1/web-watch` JSON schema (including exact `"URL"` casing, `null` handling, UTC ISO-8601 format) and `@RestControllerAdvice` error envelopes.

    * Integration test executing **Flyway** migrations cleanly from an empty database against the target RDBMS (e.g., via Testcontainers), validating the JPA schema and verifying the single-query latest-crawl lookup runs without N+1 queries.

    * OpenAPI verification test confirming `/v3/api-docs` generates valid JSON without serialization errors across services.

    * Gateway tests validating routing predicates, CORS headers, rate-limit `429` behavior, aggregated Swagger routes, and circuit-breaker `503` fallback responses.

---

## 4. Previous implementation
The following is the list of previous implementations

| SN  | Name                                                                                  | Objective                                           |
| --- | ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| 1   | [[Antigravity/SuperAppAPI/docs/Implementations/001_initial_setup\|001_initial_setup]] | Intial setup of the API repository                  |
| 2   | [[002_service_impl_and_lombok_entities]]                                              | Updating service implementation and Lombok entities |
| 3   | [[003_webwatch_crud_and_crawl_endpoints]]                                             | Implementing WebWatch CRUD, lifecycle, and crawl APIs |
