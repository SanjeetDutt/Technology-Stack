# Summary
| Property           | Value               |
| :----------------- | :------------------ |
| **Method**         | `GET`               |
| **Path**           | `/api/v1/web-watch` |
| **Authentication** | None currently      |
# Sample Response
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

# Response Field Specification

| JSON Field | Java `record` Field & Type | Source Column           | Nullable | Description                                                                                  |
| ---------- | -------------------------- | ----------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `id`       | `UUID id`                  | `website.id`            | No       | Unique identifier of the website                                                             |
| `label`    | `String label`             | `website.label`         | No       | Unique human-readable label                                                                  |
| `URL`      | `String url`               | `website.URL`           | No       | Monitored website URL                                                                        |
| `isPaused` | `boolean isPaused`         | `website.is_paused`     | No       | `true` when monitoring is paused                                                             |
| `lastRun`  | `Instant lastRun`          | `crawl_history.run_at`  | Yes      | Timestamp (UTC ISO-8601) of the most recent crawl; `null` if never crawled                   |
| `lastSeen` | `Instant lastSeen`         | `crawl_history.seen_at` | Yes      | Timestamp (UTC ISO-8601) when the latest crawl was viewed; `null` if unseen or never crawled |
| `status`   | `String status`            | `crawl_history.status`  | Yes      | Status code of the latest crawl (e.g., `CHANGE_DETECTED`); `null` if never crawled           |

# Business logic & Edge-Case Behavior
- **Active Filter:** Excludes soft-deleted websites (`deleted_at IS NULL`).
* **Paused Websites:** Websites with `is_paused = true` **are included** in the response with `isPaused: true`.
* **No Crawl History Yet:** Websites with zero rows in `crawl_history` **are still included** via `LEFT JOIN`, with `lastRun: null`, `lastSeen: null`, and `status: null`.
* **Latest Record Tie-Breaking:** Select the latest crawl entry per website ordered by `run_at DESC, id DESC` so identical `run_at` timestamps resolve deterministically.
* **Empty State:** When no active websites exist, return `200 OK` with an empty JSON array `[]`.
* **Timestamp Format:** Serialize all timestamps in UTC ISO-8601 format (`yyyy-MM-dd'T'HH:mm:ss'Z'`).
* **Deterministic Ordering:** Default ordering by `website.created_at DESC` to keep UI lists stable across refreshes.

# Database Query & Performance Requirements
-  **No N+1 Queries:** Retrieve websites and their latest crawl history in a **single database query** using a SQL window function (`ROW_NUMBER() OVER (PARTITION BY website_id ORDER BY run_at DESC, id DESC)`) or database-appropriate lateral/correlated subquery mapped directly to a Spring Data interface/DTO projection. Never iterate over `website` rows and issue per-website queries to `crawl_history`.
- **Read-Only Transaction:** Annotate the service read method with `@Transactional(readOnly = true)`.
- **Bounded Fetching Note:** Because `findAll()` on unbounded tables conflicts with `GEMINI.md` scaling hygiene, apply an explicit safety cap or adopt `Pageable` pagination once table size grows beyond small personal/team sets; keep the initial array payload contract compatible for v1.