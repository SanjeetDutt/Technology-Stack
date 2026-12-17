* **Purpose:** Acts as the single source of truth for environment-specific and shared configuration across all microservices using **Spring Cloud Config Server**.
* **Requirements:**
    * Serves per-service and shared configuration files (e.g., `application.yml`, `api-gateway-service.yml`, `webwatch-service.yml`, `notification-service.yml`) and profile overrides (`dev`, `staging`, `prod`).
    * Backed by a versioned external source (e.g., Git repository) configured strictly via environment variables—zero hardcoded credentials, DB URLs, API keys, or secrets in committed files.
    * Sensitive properties (DB passwords, API tokens, future signing keys) must be injected through environment variables or an external secrets manager / encrypted config placeholders.
    * Supports dynamic refresh (`@RefreshScope` and Actuator refresh triggers) for non-structural runtime properties such as rate-limit thresholds, CORS allowed origins, timeouts, and Resilience4j settings.
    * All client services must fail fast if required configuration cannot be loaded at startup (except non-fatal optional overrides), and expose Actuator health checks.
