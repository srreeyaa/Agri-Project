import express from "express";
import pool from "../db/index.js";
import { getAndStoreMarketPrice } from "../services/marketPrice.service.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { farmer_id, produce_name, available_qty , product_category} = req.body;

    if (!farmer_id || !produce_name || !available_qty) {
      return res.status(400).json({ error: "Missing fields" });
    }
    if (!["VEGETABLE", "FRUIT"].includes(product_category)) {
      return res.status(400).json({ error: "Invalid produce category" });
    }

    // 1) Get or create produce
    const produceRes = await pool.query(
      `SELECT * FROM produce 
       WHERE id = $1`,
        [produce_name]
    );
    if(produceRes.rowCount === 0){
        return  res.status(402).json("No Produce Found")
    }
    const produce = produceRes.rows[0];

    const marketPrice = await getAndStoreMarketPrice(produce.id, produce.name);
    if (marketPrice === null) {
      return res.status(400).json({ error: "Price not found for produce" });
    }

    const listingRes = await pool.query(
      `INSERT INTO listings (farmer_id, produce_id, available_qty, listing_price)
       VALUES ($1,$2,$3,$4)
       RETURNING *`,
      [farmer_id, produce.id, available_qty, marketPrice]
    );

    res.status(201).json(listingRes.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
//   {
//     "farmer_id": 4 ,
//     "produce_name": 2,
//     "available_qty": 40,
//     "product_category": "VEGETABLE"
// }
});

router.get("/", async (req, res) => {
  try {
    const farmerId = req.query.farmer_id
      ? Number(String(req.query.farmer_id).trim())
      : null;

    const regionId = req.query.region_id
      ? Number(String(req.query.region_id).trim())
      : null;

    if (Number.isInteger(farmerId) && farmerId > 0) {
      const result = await pool.query(
        `SELECT 
            l.*,
            p.name AS produce_name,
            p.unit AS produce_unit,
            p.category AS produce_category
         FROM listings l
         JOIN produce p ON p.id = l.produce_id
         WHERE l.farmer_id = $1
         ORDER BY l.created_at DESC`,
        [farmerId]
      );

      const rows = result.rows.map(r => ({
        ...r,
        available_qty: Number(r.available_qty),
        listing_price: Number(r.listing_price),
      }));

      return res.json(rows);
    }

    if (Number.isInteger(regionId) && regionId > 0) {
      const result = await pool.query(
        `SELECT 
            l.id,
            l.available_qty,
            l.listing_price,
            l.price_source,
            l.is_active,
            l.created_at,

            p.id       AS produce_id,
            p.name     AS produce_name,
            p.category AS produce_category,
            p.unit     AS produce_unit,

            u.id            AS farmer_id,
            u.name          AS farmer_name,
            u.base_location AS farmer_location,
            u.region_id     AS farmer_region_id

         FROM listings l
         JOIN produce p ON p.id = l.produce_id
         JOIN users u ON u.id = l.farmer_id
         WHERE l.is_active = TRUE
           AND u.region_id = $1
         ORDER BY l.created_at DESC`,
        [regionId]
      );

      const rows = result.rows.map(r => ({
        ...r,
        available_qty: Number(r.available_qty),
        listing_price: Number(r.listing_price),
      }));

      return res.json(rows);
    }

    const result = await pool.query(
      `SELECT 
          l.id,
          l.available_qty,
          l.listing_price,
          l.price_source,
          l.is_active,
          l.created_at,

          p.id       AS produce_id,
          p.name     AS produce_name,
          p.category AS produce_category,
          p.unit     AS produce_unit,

          u.id            AS farmer_id,
          u.name          AS farmer_name,
          u.base_location AS farmer_location,
          u.region_id     AS farmer_region_id

       FROM listings l
       JOIN produce p ON p.id = l.produce_id
       JOIN users u ON u.id = l.farmer_id
       WHERE l.is_active = TRUE
       ORDER BY l.created_at DESC`
    );

    const rows = result.rows.map(r => ({
      ...r,
      available_qty: Number(r.available_qty),
      listing_price: Number(r.listing_price),
    }));

    return res.json(rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id/deactivate" , async (req,res) =>{
   try{
       const id = Number(req.params.id)
        // console.log(id)
       const result = pool.query(
           `UPDATE listings 
            SET is_active = false
            WHERE id = $1
            RETURNING *`,
           [id]
       );

       if(result.rowCount === 0){
           return res.status(404).json({error : "No Listing Found"})
       }

       res.json(result);
   } catch (err){
       res.status(500).json({ error : err.message})
   }
});

router.patch("/:id/qty" , async (req,res)=>{
   try{
       const id = Number(req.params.id)
       const { available_qty } = req.body;

       const qty = Number(available_qty)

       if(!Number.isFinite(qty) || qty < 0){
           res.status(400).json({error : "Quantity Must Be Greater Than 0"});
       }

       const is_active = qty > 0

       const result = await pool.query(
           `UPDATE listings
            SET available_qty = $1 , is_active = $2
            WHERE id = $3
            RETURNING *`,
           [available_qty , is_active , id]
       );

       if (result.rowCount === 0){
           return res.status(400).json({error : "Listing Not Found"});
       }
       res.json(result)
   }catch (err){
       res.status(500).json({error : err.message})
   }
});

export default router;
