# Task Manager API

Base URL: `http://localhost:3000`

All requests and responses use JSON.

## Task data

- `id` — unique number, created automatically
- `title` — required text, up to 120 characters
- `description` — optional text, up to 500 characters
- `status` — `pending`, `in-progress`, or `completed`
- `created_at` — creation time, set automatically

## Endpoints

### Get all tasks

`GET /api/tasks`

Returns all tasks in a `data` array.

### Get one task

`GET /api/tasks/:id`

Example: `GET /api/tasks/2`

Returns the task in a `data` object. An invalid ID returns `400`. If the task does not exist, it returns `404`.

### Create a task

`POST /api/tasks`

Example request body:

```json
{
  "title": "Learn REST API",
  "description": "Create my first task",
  "status": "pending"
}
```

Returns the created task with status `201`. If `status` is omitted, it defaults to `pending`.

### Update a task

`PUT /api/tasks/:id`

Example: `PUT /api/tasks/2`

Example request body:

```json
{
  "title": "Learn REST API",
  "description": "CRUD endpoints are working",
  "status": "in-progress"
}
```

Returns the updated task. `title` is required. If `description` is omitted, it becomes an empty string. If `status` is omitted, it defaults to `pending`.

### Delete a task

`DELETE /api/tasks/:id`

Example: `DELETE /api/tasks/2`

Successful response:

```json
{
  "message": "Task deleted successfully."
}
```

If the task does not exist, the API returns `404`.

## Validation and errors

- `title` must be non-empty and no longer than 120 characters.
- `description` can be up to 500 characters.
- `status` must be `pending`, `in-progress`, or `completed`.

Errors are returned as JSON. Example:

```json
{
  "error": "Task not found."
}
```

Common status codes:

- `400 Bad Request` — invalid task data, ID, or JSON
- `404 Not Found` — task or route does not exist
- `500 Internal Server Error` — unexpected server error