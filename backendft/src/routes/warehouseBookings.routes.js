import express from "express";
import pool from "../db/index.js";

const router = express.Router()

function calculateDays(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffMs = endDate - startDate;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

router.post("/", async (req, res) => {
  const client = await pool.connect();

  try {
    const { farmer_id, warehouse_id, produce_id, quantity_kg, start_date, end_date } = req.body;

    if (!farmer_id || !warehouse_id || quantity_kg === undefined) {
      return res.status(400).json({ error: "farmer_id, warehouse_id, quantity_kg required" });
    }

    const qty = Number(quantity_kg);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ error: "quantity_kg must be > 0" });
    }

    await client.query("BEGIN");

    // Validate farmer + region
    const farmerRes = await client.query(
      `SELECT id, role, region_id FROM users WHERE id=$1`,
      [farmer_id]
    );

    if (farmerRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Farmer not found" });
    }

    const farmer = farmerRes.rows[0];
    if (farmer.role !== "FARMER") {
      await client.query("ROLLBACK");
      return res.status(403).json({ error: "Only FARMER can book storage" });
    }

    // Lock warehouse row + validate region + capacity
    const whRes = await client.query(
      `SELECT id, region_id, available_capacity_kg, is_active , price_per_kg_per_day
       FROM warehouses
       WHERE id=$1
       FOR UPDATE`,
      [warehouse_id]
    );

    if (whRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Warehouse not found" });
    }

    const wh = whRes.rows[0];
    if (!wh.is_active) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Warehouse is inactive" });
    }

    if (Number(wh.region_id) !== Number(farmer.region_id)) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Warehouse must be in farmer region" });
    }

    const available = Number(wh.available_capacity_kg);
    if (qty > available) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: `Not enough capacity. Available: ${available} kg` });
    }

    const bookingStart = start_date ?? new Date().toDateString().slice(0,10)
    const bookingEnd = end_date ?? bookingStart;

    let days = 1
    if(bookingEnd){
        days = calculateDays(bookingStart , bookingEnd);
        if(days <= 0) days = 1
    }

    const price_per_kg = Number(wh.price_per_kg_per_day);
    const amoutToPay =  days * qty * price_per_kg


    // Create booking
    const bookingRes = await client.query(
      `INSERT INTO warehouse_bookings
        (warehouse_id, farmer_id, produce_id, quantity_kg, start_date, end_date , amount_to_pay)
       VALUES ($1,$2,$3,$4, COALESCE($5, CURRENT_DATE), $6 ,$7)
       RETURNING *`,
      [warehouse_id, farmer_id, produce_id ?? null, qty, start_date ?? null, end_date ?? null ,amoutToPay]
    );

    // Reduce warehouse available capacity
    const newCap = available - qty;

    const whUpdateRes = await client.query(
      `UPDATE warehouses
       SET available_capacity_kg=$1
       WHERE id=$2
       RETURNING *`,
      [newCap, warehouse_id]
    );

    await client.query("COMMIT");

    res.status(201).json({
      booking: bookingRes.rows[0],
      warehouse: whUpdateRes.rows[0],
    });

  } catch (err) {
    try { await client.query("ROLLBACK"); } catch {}
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
// {
//   "farmer_id": 1,
//   "warehouse_id": 1,
//   "produce_id": 1,
//   "quantity_kg": 100,
//   "start_date": "2026-02-05",
//   "end_date": "2026-02-15"
// }
});

router.patch("/:id/release", async (req, res) => {
  const client = await pool.connect();

  try {
    const bookingId = Number(req.params.id);
    const farmerId = Number(req.body.farmer_id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({ error: "Invalid booking id" });
    }
    if (!Number.isInteger(farmerId) || farmerId <= 0) {
      return res.status(400).json({ error: "farmer_id required" });
    }

    await client.query("BEGIN");

    // 1) Lock booking
    const bookingRes = await client.query(
      `SELECT id, farmer_id, warehouse_id, quantity_kg, status
       FROM warehouse_bookings
       WHERE id=$1
       FOR UPDATE`,
      [bookingId]
    );

    if (bookingRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Booking not found" });
    }

    const booking = bookingRes.rows[0];

    if (Number(booking.farmer_id) !== farmerId) {
      await client.query("ROLLBACK");
      return res.status(403).json({ error: "Not your booking" });
    }

    if (booking.status !== "ACTIVE") {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Only ACTIVE bookings can be released" });
    }

    // 2) Lock warehouse
    const whRes = await client.query(
      `SELECT id, available_capacity_kg, total_capacity_kg
       FROM warehouses
       WHERE id=$1
       FOR UPDATE`,
      [booking.warehouse_id]
    );

    if (whRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Warehouse not found" });
    }

    const wh = whRes.rows[0];

    // 3) Add back capacity (cap at total)
    const newCap = Number(wh.available_capacity_kg) + Number(booking.quantity_kg);
    const capped = Math.min(newCap, Number(wh.total_capacity_kg));

    const whUpdateRes = await client.query(
      `UPDATE warehouses
       SET available_capacity_kg=$1
       WHERE id=$2
       RETURNING *`,
      [capped, booking.warehouse_id]
    );

    // 4) Update booking status
    const bookingUpdateRes = await client.query(
      `UPDATE warehouse_bookings
       SET status='RELEASED', end_date=CURRENT_DATE
       WHERE id=$1
       RETURNING *`,
      [bookingId]
    );

    await client.query("COMMIT");

    res.json({
      booking: bookingUpdateRes.rows[0],
      warehouse: whUpdateRes.rows[0],
    });

  } catch (err) {
    try { await client.query("ROLLBACK"); } catch {}
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

export default router;