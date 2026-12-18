# SuperAppAPI — WebWatch CRUD, Lifecycle & Crawl Endpoints

This document records the implementation of the remaining seven REST API endpoints for `webwatch-service`, the schema update removing uniqueness from `website.label`, and the removal of unused event-publishing placeholder classes, aligned with [GEMINI.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/GEMINI.md), [Web Watch Service.md](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/Services/Web%20Watch%20Service.md), and [docs/API/WebWatch](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/docs/API/WebWatch).

---

## 1. Schema & Architectural Updates

1. **Non-Unique `website.label` Column (`V3__drop_website_label_unique_constraint.sql`)**
   - Preserved `V1__create_webwatch_schema.sql` immutability and added [V3__drop_website_label_unique_constraint.sql](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/resources/db/migration/V3__drop_website_label_unique_constraint.sql) to drop `uq_website_label` and add `idx_website_label_deleted (label, deleted_at)`.
   - Removed `unique = true` from `Website.label` in [Website.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/model/Website.java) so soft-deleted records (`deleted_at IS NOT NULL`) can share a label with a newly created active record while uniqueness is enforced across active rows.

2. **Removed Event-Publishing Placeholders**
   - Removed `WebWatchEventPublisher.java`, `NoOpWebWatchEventPublisher.java`, and `ChangeDetectedEvent.java`, as external crawling/notification services interact with `webwatch-service` via REST API.
   - Added [client/package-info.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/client/package-info.java) to retain the `GEMINI.md` package layout.

---

## 2. Implemented Endpoints (`WebsiteController` → `WebsiteService` → `WebsiteServiceImpl`)

| Method & Path | Request DTO | Response (`200 OK`) | Behavior & Error Handling |
| --- | --- | --- | --- |
| `POST /api/v1/web-watch` | [CreateWebsiteRequest](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/dto/CreateWebsiteRequest.java) | [OperationStateResponse](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/dto/OperationStateResponse.java) (`{"state": true}`) | Validates `@NotBlank`/`@Size`, `@ValidHttpUrl` (`http`/`https` + host), and active label uniqueness (`400 Bad Request` on duplicate). |
| `PUT /api/v1/web-watch/{id}` | [UpdateWebsiteRequest](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/dto/UpdateWebsiteRequest.java) | `{"state": true}` | Returns `404 Not Found` if missing/soft-deleted, `400 Bad Request` on duplicate active label or invalid payload/UUID. |
| `PATCH /api/v1/web-watch/{id}/pause` | — | `{"state": true}` | Sets `is_paused = true`; `404` if missing/soft-deleted. |
| `PATCH /api/v1/web-watch/{id}/resume` | — | `{"state": true}` | Sets `is_paused = false`; `404` if missing/soft-deleted. |
| `DELETE /api/v1/web-watch/{id}` | — | `{"state": true}` | Soft-deletes by setting `deleted_at = now`; `404` if missing/already soft-deleted. |
| `POST /api/v1/web-watch/{id}/crawl` | [RecordCrawlRequest](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/dto/RecordCrawlRequest.java) | `{"state": true}` | Validates `status` against `crawl_status` (`400` if unsupported) and inserts `crawl_history` (`seen_at = null`); `404` if website missing/deleted. |
| `PATCH /api/v1/web-watch/{id}/seen` | — | `{"state": true}` | Bulk-updates `seen_at = now` on all unseen `crawl_history` rows (`seen_at IS NULL`); returns `200 OK` no-op if no crawl history exists yet; `404` if website missing/deleted. |

---

## 3. Supporting Components Added or Updated

- **Validation & DTOs:** [ValidHttpUrl.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/dto/validation/ValidHttpUrl.java), [HttpUrlValidator.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/dto/validation/HttpUrlValidator.java), and immutable request/response `record`s (`@JsonProperty("URL")` + `@JsonAlias("url")` on `CreateWebsiteRequest` / `UpdateWebsiteRequest`).
- **Repositories & Mapper:** Active-scoped lookup/uniqueness methods in [WebsiteRepository.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/repository/WebsiteRepository.java), [CrawlStatusRepository.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/repository/CrawlStatusRepository.java), bulk `@Modifying` `markUnseenAsSeen` in [CrawlHistoryRepository.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/repository/CrawlHistoryRepository.java), and entity builders in [WebsiteMapper.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/mapper/WebsiteMapper.java).
- **Exceptions:** [DuplicateWebsiteLabelException.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/exception/DuplicateWebsiteLabelException.java), [InvalidCrawlStatusException.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/exception/InvalidCrawlStatusException.java), and expanded handlers (`MethodArgumentTypeMismatchException`, `HttpMessageNotReadableException`) in [GlobalExceptionHandler.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/main/java/com/superapp/webwatch/exception/GlobalExceptionHandler.java).
- **Tests:** [HttpUrlValidatorTest.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/test/java/com/superapp/webwatch/dto/validation/HttpUrlValidatorTest.java), [WebsiteMapperTest.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/test/java/com/superapp/webwatch/mapper/WebsiteMapperTest.java), [WebsiteServiceImplTest.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/test/java/com/superapp/webwatch/service/impl/WebsiteServiceImplTest.java), [WebsiteControllerTest.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/test/java/com/superapp/webwatch/controller/WebsiteControllerTest.java), and [WebWatchIntegrationTest.java](file:///d:/Technology-Stack/Antigravity/SuperAppAPI/modules/webwatch-service/src/test/java/com/superapp/webwatch/WebWatchIntegrationTest.java).
