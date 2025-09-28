// src/routes/notes.ts
import express, { Request, Response } from "express";
import pool from "../db/connection.js";

const router = express.Router();

// GET /notes - fetch notes for a user
router.get("/", async (req: Request, res: Response) => {
  const userId = req.query.user_id as string;

  if (!userId) {
    return res.status(400).json({ error: "Missing user_id query parameter" });
  }

  console.log("Received GET /notes request for user_id:", userId);

  try {
    console.log("Running query: SELECT * FROM notes WHERE user_id = $1 ORDER BY date ASC", userId);
    const result = await pool.query(
      "SELECT * FROM notes WHERE user_id = $1 ORDER BY date ASC",
      [userId]
    );
    console.log("Query successful. Number of notes fetched:", result.rows.length);
    res.json(result.rows);
  } catch (err: any) {
    console.error("Error fetching notes for user_id:", userId, err);
    res.status(500).json({
      error: "Failed to fetch notes",
      details: err.message,
      stack: err.stack,
    });
  }
});

// POST /notes - add a new note
router.post("/", async (req: Request, res: Response) => {
  try {
    const userId = req.query.user_id as string;
    const { title, date, color } = req.body;

    if (!title || !date) {
      return res.status(400).json({ error: "Title and date are required" });
    }

    const result = await pool.query(
      "INSERT INTO notes(user_id, title, date, color) VALUES($1, $2, $3, $4) RETURNING *",
      [userId, title, date, color || "#32CD32"]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add note" });
  }
});

export default router;
