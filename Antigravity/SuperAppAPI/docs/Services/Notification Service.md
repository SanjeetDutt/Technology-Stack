* **Purpose:** Placeholder microservice routed via `/api/v1/notification/*` to establish topology and gateway routing ahead of future notification features.
* **Initial Requirements (Empty Scaffold):**
    * Bootable Spring Boot service registered with `discovery-service` and wired to `config-service`.
    * Contains the standard `GEMINI.md` package scaffold (`config`, `controller`, `service`, `repository`, `model`, `dto`, `exception`, `client`, `mapper`) with base `@RestControllerAdvice` and Actuator health/info/metrics endpoints.
    * Exposes no business endpoints yet (requests to unimplemented paths under `/api/v1/notification/*` return a standardized `404 Not Found` JSON error envelope rather than a raw stack trace or framework default HTML page).
    * No database tables required until notification requirements are defined.