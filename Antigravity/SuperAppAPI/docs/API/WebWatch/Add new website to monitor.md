# Summary
| Property           | Value               |
| :----------------- | :------------------ |
| **Method**         | `POST`              |
| **Path**           | `/api/v1/web-watch` |
| **Authentication** | None currently      |
# Sample Request Payload
```json
{
	"label": "Google India",
	"URL": "https://www.google.co.in"
}
```
# Request Field Specification

| JSON Field | Data Type | Target Column | Required | Validation                                                   | Description                 |
| ---------- | --------- | ------------- | -------- | ------------------------------------------------------------ | --------------------------- |
| label      | String    | website.label | Yes      | A valid non-null string and unique among active records (`deleted_at IS NULL`) | Unique human readable label |
| URL        | string    | website.URL   | Yes      | A valid non-null URL sting                                   | Monitored website URL       |

# Sample Response
```json
  {
	  "state": true
  }
```

# Response Field Specification

| JSON Field | Java `record` Field & Type | Source Column           | Nullable | Description                                                                                  |
| ---------- | -------------------------- | ----------------------- | -------- | -------------------------------------------------------------------------------------------- |
| state      | boolean                    | NA                      | No       | If insertion is successful then true else false                                              |
# Business logic & Edge-Case Behavior
- User will send a label and URL to add to the website table to monitor
- The application must validate the following
	- Label should be non-null, a string and should be unique among active records (`deleted_at IS NULL`) in the `website` table (soft-deleted labels may be reused)
	- URL should be in a proper URL format (`http://` or `https://`)
	- If any of the validations fail (including duplicate active label), the application should respond with `400 Bad Request` with a message indicating what is actually failing due to validation
- Once validation is complete, the label and URL should be inserted in the website table
- Once done, the application should respond to the request with a `200 OK` status code and `state` as `true`
- In case any exception error occurs, respond with a 500 internal server error.