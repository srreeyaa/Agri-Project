import express from "express";
import pool from "../db/index.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    console.log('Auth route hit, request body:', req.body);
    const { user_id } = req.body;

    if (!user_id) {
      console.log('No user_id provided');
      return res.status(400).json({ error: "user_id required" });
    }

    console.log('Querying database for user_id:', user_id);
    const result = await pool.query(
      `SELECT id, name, role, region_id, base_location
       FROM users
       WHERE id = $1`,
      [user_id]
    );

    console.log('Database query result:', result.rowCount, 'rows');

    if (result.rowCount === 0) {
      console.log('User not found');
      return res.status(401).json({ error: "Invalid user" });
    }

    const user = result.rows[0];
    console.log('User found:', user);

    res.json({
      message: "Login successful",
      user
    });
  } catch (err) {
    console.error('Auth route error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
