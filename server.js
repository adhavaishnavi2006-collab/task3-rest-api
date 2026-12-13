const express = require("express");
const Database = require("better-sqlite3");

const app = express();
const db = new Database("tasks.db");
const PORT = process.env.PORT || 3000;

app.use(express.json());

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

function validId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateTask(body) {
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return "Title is required and must be text.";
  }

  if (body.title.trim().length > 120) {
    return "Title must be 120 characters or fewer.";
  }

  if (
    body.description !== undefined &&
    typeof body.description !== "string"
  ) {
    return "Description must be text.";
  }

  if (
    body.description !== undefined &&
    body.description.length > 500
  ) {
    return "Description must be 500 characters or fewer.";
  }

  if (
    body.status !== undefined &&
    !["pending", "in-progress", "completed"].includes(body.status)
  ) {
    return "Status must be pending, in-progress, or completed.";
  }

  return null;
}

// API home route
app.get("/", (req, res) => {
  res.json({
    name: "Task Manager REST API",
    message: "API is running.",
    endpoints: {
      tasks: "/api/tasks",
      taskById: "/api/tasks/:id"
    }
  });
});

// Read all tasks
app.get("/api/tasks", (req, res) => {
  const tasks = db.prepare("SELECT * FROM tasks ORDER BY id").all();
  res.json({ data: tasks });
});

// Read one task
app.get("/api/tasks/:id", (req, res) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Task ID must be a positive number." });
  }

  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }

  res.json({ data: task });
});

// Create a task
app.post("/api/tasks", (req, res) => {
  const error = validateTask(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  const result = db
    .prepare(
      "INSERT INTO tasks (title, description, status) VALUES (?, ?, ?)"
    )
    .run(
      req.body.title.trim(),
      (req.body.description || "").trim(),
      req.body.status || "pending"
    );

  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(result.lastInsertRowid);

  res.status(201).json({ data: task });
});

// Update a task
app.put("/api/tasks/:id", (req, res) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Task ID must be a positive number." });
  }

  const error = validateTask(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

  if (!existing) {
    return res.status(404).json({ error: "Task not found." });
  }

  db.prepare(
    "UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?"
  ).run(
    req.body.title.trim(),
    (req.body.description || "").trim(),
    req.body.status || "pending",
    id
  );

  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  res.json({ data: task });
});

// Delete a task
app.delete("/api/tasks/:id", (req, res) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Task ID must be a positive number." });
  }

  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Task not found." });
  }

  res.json({ message: "Task deleted successfully." });
});

// Unknown route response
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// JSON and unexpected error responses
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body contains invalid JSON." });
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Task API is running at http://localhost:${PORT}`);
});