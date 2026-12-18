# Summary
| Property           | Value                   |
| :----------------- | :---------------------- |
| **Method**         | `PUT`                   |
| **Path**           | `/api/v1/web-watch/:id` |
| **Authentication** | None currently          |
# Sample request
```json
{
    "label": "Url label",
    "URL": "https://site.com/"
}
```

# Request Field Specification

| JSON Field | Java `record` Field & Type | Source Column   | Nullable | Description                 |
| ---------- | -------------------------- | --------------- | -------- | --------------------------- |
| `label`    | `String label`             | `website.label` | No       | Unique human-readable label |
| `URL`      | `String url`               | `website.URL`   | No       | Monitored website URL       |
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
- The user also needs to send a valid request payload. The payload should have the following details
	- Label: 
		- Unique human-friendly string among active records (`deleted_at IS NULL`) in the `website` table
		- It can be the current value or an updated value, but it cannot match another active row's label in the table
	- URL
		- A valid non-null URL string (`http://` or `https://`)
- The application must validate the ID. If the ID doesn't exist (or is soft-deleted) in the table, then respond with `404 Not Found` and say the ID does not exist
- The application should also validate the request payload. In case of an error (including duplicate active label), respond with `400 Bad Request` and send a validation error message
- Once validation is complete, the website table should update the `label` and `URL` field with details provided in the payload against the id provided in the URL and respond with a `200 OK` status code and a response with `state = true`
- In case of any error, respond with a 500 status code and an error message in the response