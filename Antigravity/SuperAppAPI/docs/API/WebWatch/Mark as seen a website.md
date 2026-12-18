# Summary
| Property           | Value                        |
| :----------------- | :--------------------------- |
| **Method**         | `PATCH`                      |
| **Path**           | `/api/v1/web-watch/:id/seen` |
| **Authentication** | None currently               |
# Sample Request Payload
- No payload needed
# Sample Response
```json
  {
	  "state": true
  }
```

# Response Field Specification

| JSON Field | Java `record` Field & Type | Source Column | Nullable | Description                                                  |
| ---------- | -------------------------- | ------------- | -------- | ------------------------------------------------------- |
| `state`    | `boolean`                  | NA            | No       | `true` when unseen crawl history records are marked as seen (or no-op if none exist) |
# Business logic & Edge-Case Behavior
- The user needs to send a valid website ID in the URL. The URL can be obtained from [[Get All Non-Deleted Websites with Latest Crawl History]]
- The application must validate the ID. If the ID doesn't exist (or is soft-deleted) in the table, then respond with `404 Not Found` and say the ID does not exist
- Once validation is complete, the `crawl_history` table should update `seen_at` with the current timestamp for all unseen rows (`seen_at IS NULL`) where `website_id` matches the ID provided in the URL and respond with a `200 OK` status code and a response with `state = true` (returning `200 OK` with `state = true` as a no-op if the website has no crawl history rows yet)
- In case of any error, respond with a 500 status code and an error message in the response