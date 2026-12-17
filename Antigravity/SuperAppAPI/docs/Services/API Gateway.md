* **Purpose:** Serves as the single public edge gateway built on **Spring Cloud Gateway**, offloading cross-cutting concerns from downstream services.
* **Current Scope:**
    * **Service-Discovery Routing:** Resolves downstream services via Eureka load-balanced URIs (`lb://webwatch-service`, `lb://notification-service`).
        * `/api/v1/web-watch/*` → routed to `webwatch-service`.
        * `/api/v1/notification/*` → routed to `notification-service`.
    * **CORS Validation:** Centralizes CORS configuration (allowed origins, methods, headers, credentials, preflight max-age) sourced dynamically from `config-service`. Downstream services must not duplicate conflicting global CORS rules.
    * **Rate Limiting:** Enforces stateless, distributed rate limiting at the edge (e.g., token-bucket `RequestRateLimiter` backed by Redis in multi-instance environments), returning `429 Too Many Requests` with standard retry headers (`Retry-After`) and a structured error payload. Limits (replenish rate, burst capacity, key resolver strategy such as client IP) must be externalized in `config-service`.
    * **Resilience & Timeouts:** Applies explicit gateway route timeouts and Resilience4j circuit breakers with structured `503 Service Unavailable` fallback responses when a downstream service is unavailable or degraded.
    * **Observability & Edge Headers:** Generates/propagates `traceId`, `spanId`, and correlation headers (`X-Correlation-Id`) to downstream services via Micrometer Tracing / OpenTelemetry.
    * **Centralized Swagger Aggregation:** Configures `springdoc-openapi` (WebFlux starter compatible with Spring Cloud Gateway) to aggregate downstream OpenAPI JSON specs (`/v3/api-docs`) into one unified Swagger UI dropdown (e.g., `/swagger-ui.html`) covering all the services and the gateway itself. Externalize enable/disable toggles in `config-service`.

* **Future Scope (Extension Point):**
    * **Authentication & Authorization:** Reserve a dedicated security filter configuration layer (e.g., OAuth2 Resource Server / JWT verification) in `config/` so future authentication plugs into the gateway without rewriting downstream route rules. Downstream services will still enforce fine-grained domain authorization once identity propagation is enabled.
* **Statelessness:** Holds no JVM-local user session or auth state.