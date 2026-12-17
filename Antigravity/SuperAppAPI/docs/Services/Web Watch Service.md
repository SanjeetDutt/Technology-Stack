# Overview 
* **Purpose:** Owns website tracking definitions and crawl history records, exposing REST APIs under `/api/v1/web-watch/*`.
* **Requirements:**
    * Strictly isolated database (database-per-service); no other service may access WebWatch tables directly.
    * Fetches configuration from `config-service` and registers with `discovery-service`.
    * Implements clean layered architecture (`controller` → `service` → `repository`), constructor DI, immutable Java `record` DTOs, `@RestControllerAdvice` error handling, structured `LoggerFactory` logging with MDC trace context, and Actuator health/metrics endpoints.
    * Prepares a future decoupled event-publishing port (e.g., for `CHANGE_DETECTED` events to `notification-service` via message broker) without coupling synchronous API reads to Notification availability.
# Details Specification
### Database Structure

All tables belong exclusively to the `webwatch-service` schema and should be managed via versioned migration scripts (Flyway). A dedicated Schema should be created where data related to WebWatch will be stored
#### Table: `website`

| Name         | Type            | Settings                             | References | Note                                           |
| ------------ | --------------- | ------------------------------------ | ---------- | ---------------------------------------------- |
| `id`         | `UUID`          | PK, NOT NULL, UNIQUE                 | —          | Surrogate UUID identifier                      |
| `label`      | `VARCHAR(255)`  | NOT NULL, UNIQUE                     | —          | Human-readable unique display name             |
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

#### Get all non deleted website with latest crawl history
- **Method:** GET
- **Path**: /api/v1/web-watch
- **Authentication**: None currently
- **Query**: None
- **Payload**: NA
- **Sample Response**:
  ```json
  [
    {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "label": "Url label",
        "URL": "https://site.com/",
        "isPaused": false,
        "lastRun": "2026-12-12T00:00:00Z",
        "lastSeen": null,
        "status": "CHANGE_DETECTED"
    }
]
  ```
- Response Field Specification

| JSON Field | Java `record` Field & Type | Source Column           | Nullable | Description                                                                                  |
| ---------- | -------------------------- | ----------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `id`       | `UUID id`                  | `website.id`            | No       | Unique identifier of the website                                                             |
| `label`    | `String label`             | `website.label`         | No       | Unique human-readable label                                                                  |
| `URL`      | `String url`               | `website.URL`           | No       | Monitored website URL                                                                        |
| `isPaused` | `boolean isPaused`         | `website.is_paused`     | No       | `true` when monitoring is paused                                                             |
| `lastRun`  | `Instant lastRun`          | `crawl_history.run_at`  | Yes      | Timestamp (UTC ISO-8601) of the most recent crawl; `null` if never crawled                   |
| `lastSeen` | `Instant lastSeen`         | `crawl_history.seen_at` | Yes      | Timestamp (UTC ISO-8601) when the latest crawl was viewed; `null` if unseen or never crawled |
| `status`   | `String status`            | `crawl_history.status`  | Yes      | Status code of the latest crawl (e.g., `CHANGE_DETECTED`); `null` if never crawled           |

- Functional & Edge-Case Behavior
	* **Active Filter:** Excludes soft-deleted websites (`deleted_at IS NULL`).
	* **Paused Websites:** Websites with `is_paused = true` **are included** in the response with `isPaused: true`.
	* **No Crawl History Yet:** Websites with zero rows in `crawl_history` **are still included** via `LEFT JOIN`, with `lastRun: null`, `lastSeen: null`, and `status: null`.
	* **Latest Record Tie-Breaking:** Select the latest crawl entry per website ordered by `run_at DESC, id DESC` so identical `run_at` timestamps resolve deterministically.
	* **Empty State:** When no active websites exist, return `200 OK` with an empty JSON array `[]`.
	* **Timestamp Format:** Serialize all timestamps in UTC ISO-8601 format (`yyyy-MM-dd'T'HH:mm:ss'Z'`).
	* **Deterministic Ordering:** Default ordering by `website.created_at DESC` to keep UI lists stable across refreshes.

##### Database Query & Performance Requirements
* **No N+1 Queries:** Retrieve websites and their latest crawl history in a **single database query** using a SQL window function (`ROW_NUMBER() OVER (PARTITION BY website_id ORDER BY run_at DESC, id DESC)`) or database-appropriate lateral/correlated subquery mapped directly to a Spring Data interface/DTO projection. Never iterate over `website` rows and issue per-website queries to `crawl_history`.
* **Read-Only Transaction:** Annotate the service read method with `@Transactional(readOnly = true)`.
* **Bounded Fetching Note:** Because `findAll()` on unbounded tables conflicts with `GEMINI.md` scaling hygiene, apply an explicit safety cap or adopt `Pageable` pagination once table size grows beyond small personal/team sets; keep the initial array payload contract compatible for v1.
