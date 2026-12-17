# Task Manager REST API

A REST API for creating, viewing, updating, and deleting tasks. Built with Node.js, Express, and PostgreSQL. The database is hosted on Neon, and the API is deployed on Vercel.

## Features

- Create, read, update, and delete tasks
- Store tasks in a PostgreSQL database
- Validate task input
- Return JSON responses and errors

## Setup

Install dependencies:

    npm install

Set the `DATABASE_URL` environment variable to your Neon PostgreSQL connection string. Keep this value private and do not add it to GitHub.

Start the API:

    npm start

The API uses port 3000 locally by default. On Vercel, it uses the port provided by the platform.

## Task fields

- `id` — automatically created unique number
- `title` — required, up to 120 characters
- `description` — optional, up to 500 characters
- `status` — `pending`, `in-progress`, or `completed`
- `created_at` — automatically set creation time

## API endpoints

- `GET /api/tasks` — get all tasks
- `GET /api/tasks/:id` — get one task
- `POST /api/tasks` — create a task
- `PUT /api/tasks/:id` — update a task
- `DELETE /api/tasks/:id` — delete a task

See [API.md](API.md) for request examples and response details.

## Deployment

The API is deployed on Vercel and connected to a Neon PostgreSQL database.

- API URL: https://task3-rest-api.vercel.app
- Tasks endpoint: https://task3-rest-api.vercel.app/api/tasks

## Project files

- `server.js` — API code
- `package.json` — project dependencies and start command
- `API.md` — endpoint documentation
