# Summary
| Property           | Value                          |
| :----------------- | :----------------------------- |
| **Method**         | `PATCH`                        |
| **Path**           | `/api/v1/web-watch/:id/resume` |
| **Authentication** | None currently                 |
# Sample Request Payload
- No payload needed
# Sample Response
```json
  {
	  "state": true
  }
```

# Response Field Specification

| JSON Field | Java `record` Field & Type | Source Column | Nullable | Description                                    |
| ---------- | -------------------------- | ------------- | -------- | ---------------------------------------------- |
| state      | boolean                    | NA            | No       | If updation is successful then true else false |
# Business logic & Edge-Case Behavior
- The user needs to send a valid website ID in the URL. The URL can be obtained from [[Get All Non-Deleted Websites with Latest Crawl History]]
- The application must validate the ID. If the ID doesn't exist (or is soft-deleted) in the table, then respond with `404 Not Found` and say the ID does not exist
- Once validation is complete, the website table should update the `is_paused` field to `false` where ID is ID provided in URL and respond with a `200 OK` status code and a response with `state = true`
- In case of any error, respond with a 500 status code and an error message in the response