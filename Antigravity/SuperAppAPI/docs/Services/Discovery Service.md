* **Purpose:** Provides a centralized **Netflix Eureka Discovery Server** registry so microservices locate each other dynamically by logical service ID rather than hardcoded hostnames or ports.
* **Requirements:**
    * Runs as a standalone Eureka Server (`register-with-eureka: false`, `fetch-registry: false` in single-node dev profiles; peer-aware in clustered production profiles).
    * All other services (`api-gateway-service`, `webwatch-service`, `notification-service`, and optionally `config-service`) register on startup and send periodic heartbeats.
    * Exposes Spring Boot Actuator health probes (`liveness`, `readiness`) and Prometheus metrics on an internal management port.
    * Externalize settings (port, heartbeat intervals, eviction timers, peer URLs) from environment variables or `config-service`.
    * Never exposed publicly through the API Gateway.