\# Task Manager REST API



A REST API for creating, viewing, updating, and deleting tasks. Built with Node.js, Express, and SQLite.



\## Features



\- Create, read, update, and delete tasks

\- Store tasks in a SQLite database

\- Validate task input

\- Return JSON responses and errors



\## Setup



Install dependencies:



&#x20;   npm install



Start the API:



&#x20;   node server.js



The API runs at http://localhost:3000. The `tasks.db` database file is created automatically.



\## Task fields



\- `id` — automatically created unique number

\- `title` — required, up to 120 characters

\- `description` — optional, up to 500 characters

\- `status` — `pending`, `in-progress`, or `completed`

\- `created\_at` — automatically set creation time



\## API endpoints



\- `GET /api/tasks` — get all tasks

\- `GET /api/tasks/:id` — get one task

\- `POST /api/tasks` — create a task

\- `PUT /api/tasks/:id` — update a task

\- `DELETE /api/tasks/:id` — delete a task



See \[API.md](API.md) for request examples and response details.



\## Project files



\- `server.js` — API code

\- `tasks.db` — SQLite database, created automatically

\- `API.md` — endpoint documentation

