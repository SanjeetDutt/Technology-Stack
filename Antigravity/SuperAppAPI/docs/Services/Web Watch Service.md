# Overview 
* **Purpose:** Owns website tracking definitions and crawl history records, exposing REST APIs under `/api/v1/web-watch/*`.
* **Requirements:**
    * Strictly isolated database (database-per-service); no other service may access WebWatch tables directly.
    * Fetches configuration from `config-service` and registers with `discovery-service`.
    * Implements clean layered architecture (`controller` → `service` → `repository`), constructor DI, immutable Java `record` DTOs, `@RestControllerAdvice` error handling, structured `LoggerFactory` logging with MDC trace context, and Actuator health/metrics endpoints.
    * Exposes REST endpoints consumed by external crawling/notification services rather than publishing broker events directly.
# Details Specification
### Database Structure

All tables belong exclusively to the `webwatch-service` schema and should be managed via versioned migration scripts (Flyway). A dedicated Schema should be created where data related to WebWatch will be stored
#### Table: `website`

| Name         | Type            | Settings                             | References | Note                                           |
| ------------ | --------------- | ------------------------------------ | ---------- | ---------------------------------------------- |
| `id`         | `UUID`          | PK, NOT NULL, UNIQUE                 | —          | Surrogate UUID identifier                      |
| `label`      | `VARCHAR(255)`  | NOT NULL                             | —          | Human-readable display name (unique among active records) |
| `URL`        | `VARCHAR(2048)` | NOT NULL                             | —          | Target website URL                             |
| `created_at` | `TIMESTAMP`     | NOT NULL                             | —          | Record creation timestamp (UTC)                |
| `is_paused`  | `BOOLEAN`       | NOT NULL                             | —          | Whether monitoring is paused (default `false`) |
| `deleted_at` | `TIMESTAMP`     | NULL                                 | —          | Soft-delete timestamp and default to NULL      |

#### Table: `crawl_history`

| Name         | Type           | Settings                     | References                                                      | Note                                            |
| ------------ | -------------- | ---------------------------- | --------------------------------------------------------------- | ----------------------------------------------- |
| `id`         | `UUID`         | PK, NOT NULL, UNIQUE         | —                                                               | Surrogate UUID identifier                       |
| `website_id` | `UUID`         | NOT NULL                     | `fk_crawl_history_website_id_Website` → `website(id)`           | Owning website                                  |
| `run_at`     | `TIMESTAMP`    | NOT NULL                     | —                                                               | Crawl execution timestamp (UTC)                 |
| `seen_at`    | `TIMESTAMP`    | NULL                         | —                                                               | Timestamp when user acknowledged/viewed the run |
| `status`     | `VARCHAR(255)` | NOT NULL                     | `fk_crawl_history_crawl_status_status` → `crawl_status(status)` | Crawl outcome status code                       |

#### Table: `crawl_status`

| Name     | Type           | Settings     | References | Note                                      |
| -------- | -------------- | ------------ | ---------- | ----------------------------------------- |
| `status` | `VARCHAR(255)` | PK, NOT NULL | —          | Lookup table of valid crawl status values |

---
### 2.4 REST API Endpoints

| Description                                                | API endpoint                        | Reference Doc                                              |
| ---------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------- |
| Getting all non-deleted website with last crawwled history | [GET]/api/v1/web-watch              | [[Get All Non-Deleted Websites with Latest Crawl History]] |
| Add new website to monitor                                 | [POST]/api/v1/web-watch             | [[Add new website to monitor]]                             |
| Pause the monitoring of a website                          | [PATCH]/api/v1/web-watch/:id/pause  | [[Pause monitoring a website]]                             |
| Resume the monitoring of a website                         | [PATCH]/api/v1/web-watch/:id/resume | [[Resume monitoring a website]]                            |
| Delete a website                                           | [DELETE]/api/v1/web-watch/:id       | [[Delete a website]]                                       |
| Update the details of a website                            | [PUT]/api/v1/web-watch/:id          | [[Update the details of a website]]                        |
| Add crawl History                                          | [POST]/api/v1/web-watch/:id/crawl   | [[Update website crawl staus]]                             |
| Marking as seen a website                                  | [PATCH]/api/v1/web-watch/:id/seen   | [[Mark as seen a website]]                           |
|                                                            |                                     |                                                            |


