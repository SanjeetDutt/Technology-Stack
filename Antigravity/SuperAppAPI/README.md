# SuperAppAPI — Spring Cloud Microservices Platform

SuperAppAPI is a stateless, database-per-service Spring Cloud microservices platform built with **Java 21**, **Spring Boot 3.4.x**, **Spring Cloud 2024.0.x**, **MySQL 8.4 LTS**, and **Redis 7**, compliant with the engineering standards in [GEMINI.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/GEMINI.md) and specifications in [docs/Requirements.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Requirements.md).

---

## 1. Architecture & Service Catalog

External clients communicate exclusively through the **API Gateway Service**, which resolves downstream instances via **Discovery Service (Eureka)** and enforces distributed Redis rate limiting, centralized CORS, correlation headers, and Resilience4j circuit breakers. All shared and per-service configuration is served by **Configuration Service**.

| Service ID | Module Path | Default Port | Public Route Prefix | Responsibility |
| --- | --- | --- | --- | --- |
| `config-service` | `modules/config-service` | `8888` | Internal only | Centralized Spring Cloud Config Server backed by Git |
| `discovery-service` | `modules/discovery-service` | `8761` (mgmt `8762`) | Internal only | Netflix Eureka service registry |
| `api-gateway-service` | `modules/api-gateway-service` | `8080` | `/` (Edge entry point) | Spring Cloud Gateway (WebFlux), CORS, Redis rate limiting, Resilience4j, Swagger aggregation |
| `webwatch-service` | `modules/webwatch-service` | `8081` | `/api/v1/web-watch` | Website change-monitoring definitions & crawl history (MySQL 8.4 + Flyway) |
| `notification-service` | `modules/notification-service` | `8082` | `/api/v1/notification/*` | Placeholder microservice scaffold returning structured `404` JSON envelopes |

---

## 2. Prerequisites

Install the following tools before building or running the platform:

- **Java Development Kit (JDK) 21** (LTS)
- **Apache Maven 3.9+** (`mvn` on `PATH`)
- **Docker & Docker Compose v2** (required for MySQL 8.4 LTS, Redis 7, optional Zipkin, and Testcontainers integration tests)
- **Git 2.40+** (used by `config-service` to clone/read the configuration repository)

---

## 3. Repository Structure

```text
SuperAppAPI/
├── pom.xml                          # Parent aggregator POM & BOM (Java 21, Spring Boot 3.4.5, Spring Cloud 2024.0.1)
├── docker-compose.yml               # Local backing infrastructure (MySQL 8.4 LTS, Redis 7, optional Zipkin)
├── .env.example                     # Environment variable template (never commit real secrets)
├── config-repo/                     # Externalized Spring Cloud Config Git repository (local dev)
│   ├── application.yml              # Shared Actuator, Tracing, Jackson UTC, OpenAPI toggles
│   ├── discovery-service.yml
│   ├── discovery-service-prod.yml
│   ├── api-gateway-service.yml
│   ├── webwatch-service.yml
│   └── notification-service.yml
├── docs/                            # System & per-service specifications
└── modules/
    ├── config-service/
    ├── discovery-service/
    ├── api-gateway-service/
    ├── webwatch-service/
    └── notification-service/
```

---

## 4. Environment Configuration

No credentials, database hosts, secrets, or environment endpoints are hardcoded in Java code or `application.yml`. Copy `.env.example` to `.env` (gitignored) and adjust values for your environment:

```powershell
Copy-Item .env.example .env
```

### Key Environment Variables

| Variable | Example / Default | Used By | Description |
| --- | --- | --- | --- |
| `CONFIG_SERVER_PORT` | `8888` | `config-service` | HTTP port for Config Server |
| `CONFIG_GIT_URI` | `file:///D:/.../SuperAppAPI/config-repo` | `config-service` | Git repository URI containing configuration files |
| `CONFIG_GIT_DEFAULT_LABEL` | `main` | `config-service` | Git branch/tag served by Config Server |
| `CONFIG_SERVER_URI` | `http://localhost:8888` | All client services | Fail-fast bootstrap URL for Config Server |
| `DISCOVERY_SERVER_PORT` | `8761` | `discovery-service` | Eureka server port |
| `DISCOVERY_MANAGEMENT_PORT` | `8762` | `discovery-service` | Internal Actuator port for health & metrics |
| `EUREKA_CLIENT_SERVICEURL_DEFAULTZONE` | `http://localhost:8761/eureka/` | All Eureka clients | Eureka registry endpoint |
| `GATEWAY_SERVER_PORT` | `8080` | `api-gateway-service` | Edge HTTP port |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000` | `api-gateway-service` | Comma-separated allowed CORS origins |
| `REDIS_HOST` / `REDIS_PORT` | `localhost` / `6379` | `api-gateway-service` | Redis instance for distributed rate limiting |
| `REDIS_PASSWORD` | _(empty locally)_ | `api-gateway-service` | Redis auth password in protected environments |
| `RATE_LIMIT_REPLENISH` / `RATE_LIMIT_BURST` | `20` / `40` | `api-gateway-service` | Token-bucket replenish rate & burst capacity per client IP |
| `WEBWATCH_SERVER_PORT` | `8081` | `webwatch-service` | HTTP port for WebWatch |
| `DB_URL` | `jdbc:mysql://localhost:3306/webwatch?...` | `webwatch-service` | MySQL 8.4 LTS JDBC URL (`serverTimezone=UTC`) |
| `DB_USER` / `DB_PASSWORD` | `superapp` / `...` | `webwatch-service` & Compose | MySQL credentials |
| `NOTIFICATION_SERVER_PORT` | `8082` | `notification-service` | HTTP port for Notification scaffold |
| `SWAGGER_API_DOCS_ENABLED` / `SWAGGER_UI_ENABLED` | `true` (dev) / `false` (prod) | Gateway, WebWatch, Notification | Controls OpenAPI/Swagger exposure |

---

## 5. Local Development Installation & Startup

### Step 1: Verify `config-repo` Git Initialization

`config-service` clones from `CONFIG_GIT_URI` on startup (`clone-on-start: true`), so `config-repo/` must be a valid Git repository with at least one commit on `main`.

If you clone this project fresh or modify files in `config-repo/`, commit changes inside `config-repo/`:

```powershell
git -C config-repo status
# If not yet initialized:
git -C config-repo init -b main
git -C config-repo add .
git -C config-repo commit -m "chore: initial externalized configs"
```

### Step 2: Start Backing Infrastructure (MySQL 8.4 LTS & Redis 7)

Start MySQL and Redis via Docker Compose:

```powershell
docker compose up -d
```

To also start Zipkin for distributed trace visualization (`http://localhost:9411`):

```powershell
docker compose --profile observability up -d
```

Verify containers are healthy:

```powershell
docker compose ps
```

### Step 3: Build & Run Automated Tests

Build all modules and execute unit, `@WebMvcTest`, Gateway WireMock, and Testcontainers integration tests (Docker must be running for Testcontainers suites):

```powershell
mvn clean verify
```

To run only non-Docker unit/slice tests when Docker is offline (Testcontainers suites use `disabledWithoutDocker = true`):

```powershell
mvn test
```

### Step 4: Load Environment Variables & Start Services in Order

All client services configure `spring.cloud.config.fail-fast: true`, so services **must** start in the following dependency order:

> **IntelliJ IDEA Note:** Each service's `application.yml` imports `optional:file:.env[.properties]` (and `optional:file:../../.env[.properties]`), so running directly from IntelliJ IDEA with `.env` present in the project root automatically picks up local variables without manual Run Configuration setup. In production/containers without `.env`, standard OS environment variables are used.

1. **`config-service`** (port `8888`)
2. **`discovery-service`** (port `8761`)
3. **Domain & Edge Services** (`webwatch-service`, `notification-service`, `api-gateway-service`)

#### PowerShell Helper (loads `.env` into current shell session)

Run this snippet in each terminal window before launching a service:

```powershell
Get-Content .env | Where-Object { $_ -and -not $_.StartsWith('#') } | ForEach-Object {
    $name, $value = $_ -split '=', 2
    [Environment]::SetEnvironmentVariable($name.Trim(), $value.Trim(), 'Process')
}
```

Then start each service in its own terminal:

```powershell
# Terminal 1 — Config Service (wait until /actuator/health is UP)
mvn -pl modules/config-service spring-boot:run

# Terminal 2 — Discovery Service (wait until http://localhost:8761 is UP)
mvn -pl modules/discovery-service spring-boot:run

# Terminal 3 — WebWatch Service
mvn -pl modules/webwatch-service spring-boot:run

# Terminal 4 — Notification Service
mvn -pl modules/notification-service spring-boot:run

# Terminal 5 — API Gateway Service
mvn -pl modules/api-gateway-service spring-boot:run
```

#### Bash / Linux / macOS Equivalent

```bash
set -a && source .env && set +a
mvn -pl modules/config-service spring-boot:run
# Repeat in separate terminals for discovery-service, webwatch-service, notification-service, api-gateway-service
```

---

## 6. Verification Endpoints (Local)

Once all five services are running and registered in Eureka (`http://localhost:8761`):

- **WebWatch API (via Gateway):** `GET http://localhost:8080/api/v1/web-watch`
- **Notification Placeholder (via Gateway):** `GET http://localhost:8080/api/v1/notification/test` → returns standardized `404` JSON `ErrorResponse`
- **Unified Swagger UI (via Gateway):** `http://localhost:8080/swagger-ui.html`
- **Health & Readiness Probes:**
  - Gateway: `http://localhost:8080/actuator/health`
  - WebWatch: `http://localhost:8081/actuator/health`
  - Notification: `http://localhost:8082/actuator/health`
  - Config Server: `http://localhost:8888/actuator/health`
  - Discovery Server (management port): `http://localhost:8762/actuator/health`
- **Prometheus Metrics:** `/actuator/prometheus` on each service

---

## 7. Database & Flyway Migration Guidelines (`webwatch-service`)

- **Schema Ownership:** `webwatch-service` exclusively owns the `webwatch` schema in MySQL 8.4 LTS.
- **UUID Primary Keys:** `website.id`, `crawl_history.id`, and `crawl_history.website_id` use `BINARY(16)` (`java.util.UUID`). To inspect UUIDs directly in MySQL SQL clients, use `BIN_TO_UUID(id)`.
- **Validation Gates:** `spring.jpa.hibernate.ddl-auto=validate`, `spring.flyway.validate-on-migrate=true`, and `spring.flyway.clean-disabled=true` are enforced via `config-repo/webwatch-service.yml`.
- **Immutability Rule:** Never edit already-applied scripts (`V1__create_webwatch_schema.sql`, `V2__seed_crawl_status.sql`). Always create a new incremented file (`V3__<snake_case_description>.sql`) for future schema changes.

---

## 8. Production Deployment Guidelines

### 8.1 Building Deployable Artifacts

Package standalone executable Spring Boot JARs for all modules:

```powershell
mvn clean package -DskipTests
```

Artifacts are generated under each module's `target/` directory:
- `modules/config-service/target/config-service-0.1.0-SNAPSHOT.jar`
- `modules/discovery-service/target/discovery-service-0.1.0-SNAPSHOT.jar`
- `modules/api-gateway-service/target/api-gateway-service-0.1.0-SNAPSHOT.jar`
- `modules/webwatch-service/target/webwatch-service-0.1.0-SNAPSHOT.jar`
- `modules/notification-service/target/notification-service-0.1.0-SNAPSHOT.jar`

### 8.2 Containerization Template

Each service can be packaged into a minimal JRE 21 container image (passing configuration solely via environment variables):

```dockerfile
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY target/*.jar app.jar
USER appuser
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
```

### 8.3 Production Hardening Checklist

1. **Externalize Config Repo & Secrets:**
   - Host `config-repo` in a private versioned Git repository with read-only deploy credentials/SSH keys injected via `CONFIG_GIT_URI`, `SPRING_CLOUD_CONFIG_SERVER_GIT_USERNAME`, and `SPRING_CLOUD_CONFIG_SERVER_GIT_PASSWORD`.
   - Inject `DB_URL`, `DB_USER`, `DB_PASSWORD`, and `REDIS_PASSWORD` from your secret manager (Kubernetes Secrets, AWS Secrets Manager, GCP Secret Manager, or HashiCorp Vault).
2. **Clustered Service Discovery:**
   - Activate `SPRING_PROFILES_ACTIVE=prod` on `discovery-service` to load `discovery-service-prod.yml`, enabling Eureka self-preservation and peer replication via `EUREKA_PEER_URLS`.
3. **Network & Edge Isolation:**
   - Expose **only** `api-gateway-service` publicly behind TLS termination (load balancer / ingress).
   - Keep `config-service`, `discovery-service`, `webwatch-service`, `notification-service`, MySQL, and Redis on private internal networks.
   - Restrict Actuator ports/endpoints (`/actuator/prometheus`, `/actuator/refresh`, `/actuator/info`) to internal cluster/monitoring networks.
4. **Disable Public Swagger UI in Production:**
   - Set `SWAGGER_API_DOCS_ENABLED=false` and `SWAGGER_UI_ENABLED=false` in production environments.
5. **Orchestrator Health Probes (Kubernetes Example):**
   - **Liveness:** `GET /actuator/health/liveness`
   - **Readiness:** `GET /actuator/health/readiness`
6. **Dynamic Configuration Refresh:**
   - After updating non-structural runtime properties (e.g., `RATE_LIMIT_REPLENISH`, `CORS_ALLOWED_ORIGINS`) in the Git config repo, trigger `POST /actuator/refresh` internally on target instances (or use Spring Cloud Bus) without restarting pods.

---

## 9. Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Client service fails immediately at startup | `config-service` not up or `CONFIG_SERVER_URI` unset | Start `config-service` first and verify `CONFIG_SERVER_URI` points to it (`fail-fast: true` is intentional). |
| `webwatch-service` fails Flyway validation | Schema changed manually or `V1`/`V2` edited after execution | Revert manual edits or add a new `V3__...sql` migration; never modify applied migrations. |
| Gateway returns `503 Service Unavailable` | Downstream service not yet registered in Eureka or circuit breaker open | Wait for Eureka registration (`http://localhost:8761`) and check downstream `/actuator/health`. |
| Gateway returns `429 Too Many Requests` | Redis rate limiter bucket exhausted | Inspect `Retry-After` header or tune `RATE_LIMIT_REPLENISH` / `RATE_LIMIT_BURST`. |
