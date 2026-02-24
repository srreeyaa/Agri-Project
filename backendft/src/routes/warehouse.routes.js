import express from "express";
import pool from "../db/index.js"

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const {
      owner_id,
      region_id,
      name,
      location,
      total_capacity_kg,
      price_per_kg_per_day,
      is_cold_storage
    } = req.body;

    if (
      !owner_id ||
      !region_id ||
      !name ||
      !location ||
      total_capacity_kg === undefined ||
      price_per_kg_per_day === undefined
    ) {
      return res.status(400).json({ error: "Missing Values" });
    }

    const totalCap = Number(total_capacity_kg);
    const price = Number(price_per_kg_per_day);

    if (!Number.isFinite(totalCap) || totalCap <= 0) {
      return res.status(400).json({ error: "total_capacity_kg must be > 0" });
    }
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: "price_per_kg_per_day must be >= 0" });
    }

    // Role guard
    const ownerRes = await pool.query(
      `SELECT id, role, region_id FROM users WHERE id=$1`,
      [owner_id]
    );
    if (ownerRes.rowCount === 0) return res.status(400).json({ error: "Owner not found" });
    if (ownerRes.rows[0].role !== "WAREHOUSE_OWNER") {
      return res.status(403).json({ error: "Only WAREHOUSE_OWNER can create warehouses" });
    }
    if (ownerRes.rows[0].region_id !== Number(region_id)) {
      return res.status(400).json({ error: "Warehouse region must match owner region" });
    }

    const result = await pool.query(
      `INSERT INTO warehouses
        (owner_id, region_id, name, location,
         total_capacity_kg, available_capacity_kg,
         price_per_kg_per_day, is_cold_storage)
       VALUES ($1,$2,$3,$4,$5,$5,$6,$7)
       RETURNING *`,
      [owner_id, region_id, name, location, totalCap, price, Boolean(is_cold_storage)]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
// API req format
// {
//     "owner_id": 3,
//     "region_id": 1,
//     "name": "Erumely Dry Warehouse",
//     "location": "Town Road",
//     "total_capacity_kg" : 2000,
//     "price_per_kg_per_day": 8,
//     "is_cold_storage": false
// }
});

router.get("/", async (req, res) => {
  try {
    const regionId = req.query.region_id
      ? Number(String(req.query.region_id).trim())
      : null;

    const ownerId = req.query.owner_id
      ? Number(String(req.query.owner_id).trim())
      : null;

    // Owner dashboard view
    if (Number.isInteger(ownerId) && ownerId > 0) {
      const result = await pool.query(
        `SELECT *
         FROM warehouses
         WHERE owner_id = $1
         ORDER BY created_at DESC`,
        [ownerId]
      );
      return res.json(result.rows);
    }

    // Region browse view (farmers/buyers)
    if (Number.isInteger(regionId) && regionId > 0) {
      const result = await pool.query(
        `SELECT 
            w.id,
            w.name,
            w.location,
            w.total_capacity_kg,
            w.available_capacity_kg,
            w.price_per_kg_per_day,
            w.is_cold_storage,
            w.created_at,

            u.name AS owner_name

         FROM warehouses w
         JOIN users u ON u.id = w.owner_id
         WHERE w.is_active = TRUE
           AND w.region_id = $1
         ORDER BY w.price_per_kg_per_day ASC`,
        [regionId]
      );

      return res.json(result.rows);
    }

    // Fallback (admin/debug)
    const result = await pool.query(
      `SELECT * FROM warehouses ORDER BY created_at DESC`
    );
    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


export default router;