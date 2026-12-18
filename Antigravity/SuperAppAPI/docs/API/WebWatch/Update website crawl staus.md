# Summary
| Property           | Value                         |
| :----------------- | :---------------------------- |
| **Method**         | `POST`                        |
| **Path**           | `/api/v1/web-watch/:id/crawl` |
| **Authentication** | None currently                |
# Sample request
```json
{
    "status": "CHANGE_DETECTED"
}
```

# Request Field Specification

| JSON Field | Java `record` Field & Type | Source Column       | Nullable | Description                       |
| ---------- | -------------------------- | ------------------- | -------- | --------------------------------- |
| status     | String                     | crawl_status.status | No       | Summarized status after the crawl |
# Sample Response
```json
  {
	  "state": true
  }
```
# Response Field Specification
| JSON Field | Java `record` Field & Type | Source Column | Nullable | Description                                              |
| ---------- | -------------------------- | ------------- | -------- | -------------------------------------------------------- |
| state      | boolean                    | NA            | No       | If posting the status is successful then true else false |
# Business logic & Edge-Case Behavior
- The user needs to send a valid website ID in the URL. The URL can be obtained from [[Get All Non-Deleted Websites with Latest Crawl History]]
- The user also needs to send a valid request payload. The payload should have the following details
	- status: 
		- Summarized status after the crawl
		- It should be one of the look-up values from crawl_staus.status
- The application must validate the ID. If the ID doesn't exist (or is soft-deleted) in the table, then respond with `404 Not Found` and say the ID does not exist
- The application should also validate the request payload. In case of an error, respond with `400 Bad Request` and send a validation error message
- Once validation is complete, the application should insert the following data in `crawl_history` and respond with a `200 OK` status code and a response with `state = true`
	- id = Unique generate UUID
	- website_id = from the URL
	- run_at = current timestamp
	- seen_at = null
	- status = from payload
- In case of any error, respond with a 500 status code and an error message in the response