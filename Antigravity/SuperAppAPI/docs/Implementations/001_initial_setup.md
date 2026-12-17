# SuperAppAPI — Initial Setup & Architecture Implementation Plan

This document records the approved implementation plan and architecture for **SuperAppAPI** in `d:\Technology-Stack\Antigravity\SuperAppAPI`, aligned with:
- [GEMINI.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/GEMINI.md)
- [Requirements.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Requirements.md)
- [API Gateway.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Services/API%20Gateway.md)
- [Configuration Service.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Services/Configuration%20Service.md)
- [Discovery Service.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Services/Discovery%20Service.md)
- [Web Watch Service.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Services/Web%20Watch%20Service.md)
- [Notification Service.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Services/Notification%20Service.md)

---

## 1. Confirmed Specifications & Architectural Decisions

| # | Area | Decision |
| --- | --- | --- |
| 1 | **Specification Source** | Strictly targets [Requirements.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Requirements.md) and [Services/*.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Services). |
| 2 | **Primary Key Type (`UUID`)** | `UUID` (`java.util.UUID`) for `website.id`, `crawl_history.id`, and `crawl_history.website_id`, stored as `BINARY(16)` in MySQL 8.4 LTS and serialized as UUID strings in `WebsiteSummaryResponse`. |
| 3 | **Route Path Normalization** | Standardized strictly on `/api/v1/web-watch` (`webwatch-service`) and `/api/v1/notification` (`notification-service`). |
| 4 | **JSON `"URL"` Property Casing** | `WebsiteSummaryResponse.url` annotated with `@JsonProperty("URL")` and verified via `@WebMvcTest`. |
| 5 | **Default List Ordering** | Active websites ordered strictly by `website.created_at DESC`. |
| 6 | **Build Tool & Runtime Stack** | **Java 21**, **Maven** (multi-module aggregator with independent deployable service modules and shared BOM—zero shared domain code), **Spring Boot 3.4.5**, **Spring Cloud 2024.0.1**, **MySQL 8.4 LTS** (`webwatch` schema), and **Redis 7** (gateway distributed rate limiting). |
| 7 | **Label Uniqueness Constraint** | Table-level `UNIQUE` constraint on `website.label` (`CONSTRAINT uq_website_label UNIQUE (label)`). |
| 8 | **Local Development Bootstrap** | [docker-compose.yml](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docker-compose.yml) (MySQL 8.4 LTS, Redis 7, optional Zipkin) + Git-initialized [config-repo](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/config-repo) referenced via `CONFIG_GIT_URI`, paired with two-layer optional `.env` loading for local/IDE execution. |
| 9 | **Module Layout** | All five microservices placed under `modules/<service-name>/`. |

---

## 2. Repository & Module Layout

```text
SuperAppAPI/
├── pom.xml                                  # Parent aggregator POM + BOM + Java 21 compiler/surefire config
├── README.md                                # Installation, local startup, and production deployment guidelines
├── docker-compose.yml                       # Local dev infra: MySQL 8.4 LTS, Redis 7, optional Zipkin
├── .env.example                             # Environment variable template (no hardcoded secrets)
├── .editorconfig                            # 4-space indentation, LF endings, UTF-8
├── config-repo/                             # Externalized Spring Cloud Config Git repository (branch: main)
│   ├── application.yml                      # Shared Eureka, Jackson UTC, Actuator probes, Tracing, OpenAPI toggles
│   ├── discovery-service.yml
│   ├── discovery-service-prod.yml
│   ├── api-gateway-service.yml
│   ├── webwatch-service.yml
│   └── notification-service.yml
├── docs/
│   ├── Requirements.md
│   ├── Implementations/
│   │   └── 001_initial_setup.md
│   └── Services/
└── modules/
    ├── config-service/
    ├── discovery-service/
    ├── api-gateway-service/
    ├── webwatch-service/
    └── notification-service/
```

---

## 3. Cross-Cutting Engineering Standards (`GEMINI.md` Compliance)

1. **Dependency Injection & Immutability**
   - Constructor injection only with `private final` fields across services, controllers, mappers, filters, and exception handlers.
   - All API DTOs, error payloads (`ErrorResponse`, `FieldErrorDetail`), domain events (`ChangeDetectedEvent`), and `@ConfigurationProperties` (`GatewayOpenApiProperties`, `WebWatchProperties`, `NotificationOpenApiProperties`) implemented as Java `record` types.
   - Collections returned as immutable lists (`List.copyOf(...)`, `Stream.toList()`).
   - `Optional<T>` reserved strictly for return types and null-safe pipelines—never used in fields, DTOs, or parameters.

2. **Formatting & Code Hygiene**
   - 4-space indentation across Java, SQL, XML, and YAML (zero literal tabs).
   - One `public` top-level type per `.java` file; member order: constants → fields → constructors → public → protected → private.
   - Named `static final` constants for column lengths, header names, error codes, and defaults.
   - SLF4J `LoggerFactory` with `{}` parameterized logs and **Log-Act-Throw** exception handling.

3. **Standardized Error Contract (`@RestControllerAdvice` / WebFlux `ErrorWebExceptionHandler`)**
   - Consistent `ErrorResponse` JSON envelope:
     `timestamp` (UTC), `status`, `errorCode`, `message`, `path`, `traceId`, `fieldErrors`.
   - Zero stack traces, SQL errors, or internal class names exposed to clients.

4. **Observability & OpenAPI**
   - Actuator `health` (`liveness`, `readiness`), `info`, and `prometheus` endpoints enabled via shared `config-repo/application.yml`.
   - Micrometer Tracing + OpenTelemetry propagation (`traceId`, `spanId`, `correlationId`) included in structured log patterns.
   - `OpenApiConfig` in `api-gateway-service`, `webwatch-service`, and `notification-service` defines service metadata and a reserved `bearerAuth` (`JWT`) security scheme, controlled by externalized `SWAGGER_API_DOCS_ENABLED` and `SWAGGER_UI_ENABLED` flags.

5. **Two-Layer Local `.env` + Fail-Fast Config Server Bootstrap**
   - `config-service` imports `optional:file:.env[.properties]` and `optional:file:../../.env[.properties]` so local/IDE runs resolve `CONFIG_GIT_URI` without hardcoded values.
   - Client services (`discovery-service`, `api-gateway-service`, `webwatch-service`, `notification-service`) import `.env` and `classpath:config-client.yml` in `application.yml`, while `config-client.yml` imports `configserver:${CONFIG_SERVER_URI}` with `spring.cloud.config.fail-fast: true`. Because Spring Boot merges `.env` before resolving child `config-client.yml` imports, `CONFIG_SERVER_URI` resolves seamlessly from `.env` locally and from OS environment variables in containers/production.

---

## 4. Service-by-Service Architecture

### 4.1 `modules/config-service`
- `@EnableConfigServer` backed by Git (`${CONFIG_GIT_URI}`, branch `${CONFIG_GIT_DEFAULT_LABEL:main}`, `clone-on-start: true`).
- Serves shared `application.yml` and per-service configs from `config-repo/`.

### 4.2 `modules/discovery-service`
- `@EnableEurekaServer` with standalone defaults in `discovery-service.yml` and peer-aware clustering in `discovery-service-prod.yml`.
- Exposes internal Actuator probes on management port `${DISCOVERY_MANAGEMENT_PORT:8762}`; never exposed publicly through the Gateway.

### 4.3 `modules/api-gateway-service`
- **Service-Discovery Routing:**
  - `/api/v1/web-watch/**` → `lb://webwatch-service`
  - `/api/v1/notification/**` → `lb://notification-service`
  - `/v3/api-docs/webwatch-service` & `/v3/api-docs/notification-service` → rewritten `/v3/api-docs` routes for unified Swagger UI at `/swagger-ui.html`.
- **CORS:** Centralized in `config-repo/api-gateway-service.yml` (`CORS_ALLOWED_ORIGINS`).
- **Rate Limiting:** Redis-backed `RequestRateLimiter` with `RateLimiterConfig.clientIpKeyResolver()` and `RateLimitResponseGlobalFilter` enriching `429` responses with `Retry-After` and structured `ErrorResponse` JSON.
- **Resilience:** Explicit connect/response timeouts and Resilience4j circuit breakers forwarding to `FallbackController` (`503 Service Unavailable` + `ErrorResponse` + cause logging).
- **Observability & Future Auth:** `CorrelationIdGlobalFilter` (`X-Correlation-Id` propagation and MDC), `GlobalErrorWebExceptionHandler`, and `SecurityPlaceholderConfig` reserved for future OAuth2/JWT verification.

### 4.4 `modules/webwatch-service`
- **Database & Flyway (MySQL 8.4 LTS):**
  - `V1__create_webwatch_schema.sql`: creates `crawl_status`, `website` (`BINARY(16)` UUID PK, `uq_website_label`, `idx_website_deleted_created`), and `crawl_history` (`BINARY(16)` UUID PK/FK, `fk_crawl_history_website_id_Website`, `fk_crawl_history_crawl_status_status`, `idx_crawl_history_website_run_id`).
  - `V2__seed_crawl_status.sql`: idempotent seed (`CHANGE_DETECTED`, `NO_CHANGES`, `ERROR`).
  - Enforces `spring.jpa.hibernate.ddl-auto=validate`, `validate-on-migrate=true`, `clean-disabled=true`.
- **Single-Query Read Path (`GET /api/v1/web-watch`):**
  - `WebsiteRepository.findActiveWebsitesWithLatestCrawl(int maxResults)` executes a single MySQL CTE using `ROW_NUMBER() OVER (PARTITION BY ch.website_id ORDER BY ch.run_at DESC, ch.id DESC)`, `LEFT JOIN` to `website` (`WHERE w.deleted_at IS NULL`), ordered by `w.created_at DESC` and bounded by `superapp.webwatch.max-results`.
  - `WebsiteService.getActiveWebsites()` runs in `@Transactional(readOnly = true)` and maps projections via `WebsiteMapper` to immutable `WebsiteSummaryResponse` records (`UUID id`, `@JsonProperty("URL") String url`, UTC `yyyy-MM-dd'T'HH:mm:ss'Z'` timestamps).
- **Future Event Port:** `WebWatchEventPublisher` interface, `ChangeDetectedEvent` record, and `NoOpWebWatchEventPublisher` placeholder decouple future broker notifications from synchronous API reads.

### 4.5 `modules/notification-service`
- Bootable scaffold containing all `GEMINI.md` layer packages (`config`, `controller`, `service`, `repository`, `model`, `dto`, `exception`, `client`, `mapper`), `OpenApiConfig`, `ClockConfig`, Flyway disabled until schema definition, and `GlobalExceptionHandler` returning `404 Not Found` `ErrorResponse` JSON envelopes for unimplemented `/api/v1/notification/**` endpoints.

---

## 5. Verification Strategy

| Module | Test Class | Coverage |
| --- | --- | --- |
| `config-service` | `ConfigServiceApplicationTests` | Context startup (`native` profile), `/actuator/health`, serving `/webwatch-service/default`. |
| `discovery-service` | `DiscoveryServiceApplicationTests` | Eureka Server startup and `/actuator/health`. |
| `api-gateway-service` | `ApiGatewayRoutingTests` | WireMock routing, CORS headers, `X-Correlation-Id`, `429` + `Retry-After`, `503` circuit-breaker fallback, aggregated OpenAPI & `/v3/api-docs`. |
| `api-gateway-service` | `ApiGatewayRateLimiterIT` | Testcontainers Redis 7 distributed token-bucket `429` enforcement (`disabledWithoutDocker = true`). |
| `webwatch-service` | `WebsiteMapperTest`, `WebsiteServiceTest` | Unit tests for paused sites, empty lists, null crawl fields, and UUID mapping. |
| `webwatch-service` | `WebsiteControllerTest` | `@WebMvcTest` JSON schema (`"URL"` uppercase, UUID string, `null` handling, UTC ISO-8601) and `@RestControllerAdvice` `ErrorResponse`. |
| `webwatch-service` | `WebWatchIntegrationTest` | Testcontainers MySQL 8.4 Flyway `V1`/`V2`, `ddl-auto=validate`, `created_at DESC` ordering, `ROW_NUMBER()` tie-breaking, `uq_website_label`, Hibernate `Statistics` single-query assertion (`getPrepareStatementCount() == 1`), and `/v3/api-docs` (`disabledWithoutDocker = true`). |
| `notification-service` | `NotificationServiceApplicationTests` | `404` JSON envelope on `/api/v1/notification/test`, `/actuator/health`, and `/v3/api-docs`. |
