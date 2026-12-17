const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});

app.use(express.json());

// Neon mein tasks table na ho to bana dega.
const dbReady = pool.query(`
  CREATE TABLE IF NOT EXISTS tasks (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(async (req, res, next) => {
  try {
    await dbReady;
    next();
  } catch (error) {
    next(error);
  }
});

function validId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateTask(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof body.title !== "string" ||
    !body.title.trim()
  ) {
    return "Title is required and must be text.";
  }

  if (body.title.trim().length > 120) {
    return "Title must be 120 characters or fewer.";
  }

  if (body.description !== undefined && typeof body.description !== "string") {
    return "Description must be text.";
  }

  if (body.description !== undefined && body.description.length > 500) {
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

app.get("/", (req, res) => {
  res.json({
    name: "Task Manager REST API",
    message: "API is running.",
    endpoints: {
      tasks: "/api/tasks",
      taskById: "/api/tasks/:id",
    },
  });
});

// Read all tasks
app.get("/api/tasks", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM tasks ORDER BY id");
    res.json({ data: result.rows });
  } catch (error) {
    next(error);
  }
});

// Read one task
app.get("/api/tasks/:id", async (req, res, next) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Task ID must be a positive number." });
  }

  try {
    const result = await pool.query("SELECT * FROM tasks WHERE id = $1", [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Task not found." });
    }

    res.json({ data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Create a task
app.post("/api/tasks", async (req, res, next) => {
  const error = validateTask(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const result = await pool.query(
      `INSERT INTO tasks (title, description, status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        req.body.title.trim(),
        (req.body.description || "").trim(),
        req.body.status || "pending",
      ]
    );

    res.status(201).json({ data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Update a task
app.put("/api/tasks/:id", async (req, res, next) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Task ID must be a positive number." });
  }

  const error = validateTask(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const result = await pool.query(
      `UPDATE tasks
       SET title = $1, description = $2, status = $3
       WHERE id = $4
       RETURNING *`,
      [
        req.body.title.trim(),
        (req.body.description || "").trim(),
        req.body.status || "pending",
        id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Task not found." });
    }

    res.json({ data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Delete a task
app.delete("/api/tasks/:id", async (req, res, next) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Task ID must be a positive number." });
  }

  try {
    const result = await pool.query("DELETE FROM tasks WHERE id = $1", [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Task not found." });
    }

    res.json({ message: "Task deleted successfully." });
  } catch (error) {
    next(error);
  }
});

// Unknown route
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Error responses
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body contains invalid JSON." });
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Task API is running on port ${PORT}`);
});