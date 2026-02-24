import express from "express";
import pool from "../db/index.js";

const router = express.Router();

router.post("/" , async (req,res) =>{
   const client = await pool.connect();
   try{
       const { buyer_id , listing_id , quantity } = req.body;
       if(!buyer_id || !listing_id || !quantity){
           return res.status(400).json({error : "BuyerID , ListinID , Quantity Required"})
       }
       const qty = Number(quantity);
       if(!Number.isInteger(qty) || qty <= 0){
           return res.status(400).json({error : "Quantity Must be a positive integer"});
       }

       await client.query("BEGIN");

       const buyerRes = await client.query(
           `SELECT id , role FROM users WHERE id = $1`,
           [buyer_id]
       );

       if (buyerRes.rowCount === 0){
           await client.query("ROLLBACK");
           return res.status(400).json({error : "Buyer not found"});
       }

       if (buyerRes.rows[0].role !== "BUYER"){
           await client.query("ROLLBACK");
           return res.status(400).json({error : "User is not a Buyer"});
       }

       const listingRes = await client.query(
           `SELECT id , available_qty , listing_price , is_active
           FROM listings
           WHERE id = $1
           FOR UPDATE`, //locking so that no two buyer can buy the same thing
           [listing_id]
       );

       if (listingRes.rowCount === 0){
           await client.query("ROLLBACK");
           return res.status(404).json({ error : "Listing Not Found" })
       }

       const listing = listingRes.rows[0];

       if(!listing.is_active){
           await client.query("ROLLBACK");
           return res.status(400).json({ error : "Listing Is not Active" });
       }

       const available = Number(listing.available_qty);
       const unit_price = Number(listing.listing_price);

       if(qty > available){
           await client.query("ROLLBACK");
           return res.status(400).json({ error : `Not enough quantity . Available : ${available}`});
       }

       const total = qty * unit_price;

       const orderRes = await client.query(
           `INSERT INTO orders (buyer_id , listing_id , quantity , unit_price , total_price)
            VALUES ($1, $2, $3, $4 , $5)
            RETURNING *`,
           [buyer_id , listing_id , qty , unit_price , total]
       );

       const newQty = available - qty
       const newActive = newQty > 0
       console.log(newQty)
       const updateListingRes = await client.query(
           `UPDATE listings
            SET available_qty = $1 , is_active = $2
            WHERE id = $3
            RETURNING *`,
           [newQty , newActive , listing_id]
       );

       await client.query("COMMIT");

       return res.status(201).json({
           order : orderRes.rows[0],
           listing : updateListingRes.rows[0]
       });
   }catch (err){
       try{
           await client.query("ROLLBACK");
       }catch {}
       res.status(500).json({error : err.message})
   }finally {
       client.release();
   }
//    {
//     "buyer_id": 5,
//     "listing_id": 2,
//     "quantity": 4
// }
});

router.get("/" ,async (req, res)=>{
    try{
        const { buyer_id } = req.query;
        if(buyer_id){
            const result = await pool.query(
                `SELECT 
                    o.id,
                    o.buyer_id,
                    o.listing_id,
                    o.quantity,
                    o.unit_price,
                    o.total_price,
                    o.status,
                    o.created_at,
                    
                    p.id AS produce_id,
                    p.name AS produce_name,
                    p.unit AS produce_unit,
                    
                    l.farmer_id,
                    u.name AS farmer_name,
                    u.base_location AS farmer_location
                    
                 FROM orders o
                 JOIN listings l ON l.id = o.listing_id
                 JOIN produce p ON p.id = l.produce_id
                 JOIN users u ON u.id = l.farmer_id
                 where o.buyer_id = $1
                 ORDER BY o.id DESC
                    `,
                [buyer_id]
            );
            const rows = result.rows.map(r=>({
                ...r,
                unit_price : Number(r.unit_price),
                total_price : Number(r.total_price),
                quantity : Number(r.quantity)
            }))
            return res.json(rows);
        }
        const result = await pool.query(`SELECT * FROM orders ORDER BY id DESC `);
        const rows = result.rows.map(r => ({
          ...r,
          unit_price: Number(r.unit_price),
          total_price: Number(r.total_price),
          quantity: Number(r.quantity),
        }));

        res.json(rows)
    }catch (err){
        res.status(500).json({error : err.message})
    }
})

router.get("/farmer/:farmer_id", async (req , res) =>{
    try{
        const farmerId = Number(req.params.farmer_id)

        if(!Number.isFinite(farmerId) || farmerId <= 0){
            return res.status(400).json({error : "Invalid Farmer ID"})
        }
        const result = await pool.query(
            `SELECT 
             o.id,
             o.quantity,
             o.unit_price,
             o.total_price,
             o.status,
             o.created_at,
             
             p.id AS produce_id,
             p.name AS produce_name,
             p.unit AS produce_unit,
             
             u.id AS buyer_id,
             u.name AS buyer_name,
             u.base_location AS buyer_location
             
             FROM orders o 
             JOIN listings l on l.id = o.listing_id
             JOIN produce p ON p.id = l.produce_id
             JOIN users u on u.id = o.buyer_id
             WHERE l.farmer_id = $1
             ORDER BY o.id DESC`,
            [farmerId]
        )

        const rows = result.rows.map(r => ({
            ...r,
            quantity : Number(r.quantity),
            unit_price : Number(r.unit_price),
            total_price : Number(r.total_price)
        }));
        res.json(rows)
    }catch (err){
        res.status(500).json({ error : err.message})
    }
});

router.patch("/:id/cancel" , async (req,res)=>{
   const client = await pool.connect();

   try{
        const orderId  = Number(req.params.id);
        if(!Number.isFinite(orderId) || orderId <= 0){
            return res.status(400).json({ error : "Invalid Order ID" });
        }

        await client.query("BEGIN");

        const orderRes = await client.query(
            `SELECT id , status , listing_id , quantity
             FROM orders
             WHERE id = $1
             FOR UPDATE `,
            [orderId]
        );

        if (orderRes.rowCount === 0){
            await client.query("ROLLBACK");
            return res.status(404).json({ error : "ORDER NOT FOUND" });
        }

        const order = orderRes.rows[0];

        if(order.status === "CONFIRMED"){
            await client.query("ROLLBACK");
            return res.status(400).json({ error : "Cannot Cancel A Confirmed Order"})
        }

        if(order.status === "CANCELLED"){
            await client.query("ROLLBACK");
            return res.status(400).json({ error : "ORDER ALREADY CANCELLED"})
        }

        const updateOrderRes = await client.query(
            `UPDATE orders
             SET status = 'CANCELLED'
             WHERE id = $1
             RETURNING *`,
            [orderId]
        );

        const listingRes = await client.query(
            `SELECT id , available_qty
             FROM listings
             WHERE id = $1
             FOR UPDATE `,
            [order.listing_id]
        );

        if(listingRes.rowCount === 0){
            await client.query("ROLLBACK");
            return res.status(400).json({ error : "Listing Not found For This Order"});
        }

        const listing = listingRes.rows[0]
        const newQty = Number(listing.available_qty) + Number(order.quantity);

        const updatelListingRes = await client.query(
            `UPDATE listings
             SET available_qty = $1 , is_active = true
             WHERE id =$2
             RETURNING *`,
            [newQty , order.listing_id]
        );

        await client.query("COMMIT");

        res.json({
            order : updateOrderRes.rows[0],
            listing : updatelListingRes.rows[0]
        })

   }catch (err){
       try { await client.query("ROLLBACK"); } catch {}
       res.status(500).json({ error : err.message })
   } finally {
       client.release();
   }
});

router.patch("/:id/confirm" , async (req,res) =>{
    const client = await pool.connect()
    try{
        const orderID = Number(req.params.id);
        const farmerID = Number(req.query.farmer_id)
        if(!Number.isFinite(orderID) || orderID <= 0){
            return res.status(400).json({error : "ID Should be greater than 0"})
        }
        if(!Number.isFinite(farmerID) || farmerID <=0){
            return res.status(400).json({error : "Farmer ID is Required"})
        }

        client.query("BEGIN")

        const farmerRes = await client.query(
            `SELECT * FROM users 
             WHERE id = $1`,
            [farmerID]
        )

        if (farmerRes.rowCount === 0 || farmerRes.rows[0].role !== "FARMER"){
            await client.query("ROLLBACK");
            return res.status(403).json({ error : "Only Farmers Can Confirm Order"})
        }

        const orderRes = await client.query(
            `SELECT  status , listing_id , quantity 
            FROM orders 
            WHERE id = $1
            FOR UPDATE `,
            [orderID]
        )

        if(orderRes.rowCount === 0){
            await client.query("ROLLBACK");
            return res.status(400).json({error : "No Order Found For This ID"})
        }

        const order = orderRes.rows[0]

        if(order.status === "CANCELLED"){
            await client.query("ROLLBACK");
            return res.status(404).json({ error : "Cannot Confirm a Cancelled Order"})
        }

        if(order.status === "DELIVERED"){
            await client.query("ROLLBACK");
            return res.status(404).json({ error : "Order Already Delivered "})
        }

        const confirmRes = await client.query(
            `UPDATE orders 
             SET status = 'CONFIRMED'
             WHERE id = $1
             RETURNING *`,
            [orderID]
        )

        await client.query("COMMIT")

        res.json({
            order : confirmRes.rows[0]
        })

    }catch (err){
        try { await client.query("ROLLBACK");} catch {}
        res.status(500).json({ error : err.message })
    }finally {
        client.release()
    }
})

router.patch("/:id/delivered" , async (req,res) =>{
    const client = await pool.connect()
    try{
        const farmerID = Number(req.query.farmer_id)
        const orderID = Number(req.params.id);
        if(!Number.isFinite(orderID) || orderID <= 0){
            return res.status(400).json({error : "ID Should be greater than 0"})
        }
        if(!Number.isFinite(farmerID) || farmerID <=0){
            return res.status(400).json({error : "Farmer ID is Required"})
        }
        await client.query("BEGIN")

        const farmerRes = await client.query(
            `SELECT * FROM users 
             WHERE id = $1`,
            [farmerID]
        )

        if (farmerRes.rowCount === 0 || farmerRes.rows[0].role !== "FARMER"){
            await client.query("ROLLBACK");
            return res.status(403).json({ error : "Only Farmers Can Deliver Order"})
        }

        const orderRes = await client.query(
            `SELECT  status  
            FROM orders 
            WHERE id = $1
            FOR UPDATE `,
            [orderID]
        )

        if(orderRes.rowCount === 0){
            await client.query("ROLLBACK");
            return res.status(400).json({error : "No Order Found For This ID"})
        }

        const order = orderRes.rows[0]

        if(order.status !== "CONFIRMED"){
            await client.query("ROLLBACK");
            return res.status(400).json({ error : "Cannot Deliver a Pending , Cancelled or Delivered Order"})
        }

        const confirmRes = await client.query(
            `UPDATE orders 
             SET status = 'DELIVERED'
             WHERE id = $1
             RETURNING *`,
            [orderID]
        )

        await client.query("COMMIT")

        res.json({
            order : confirmRes.rows[0]
        })

    }catch (err){
        try { await client.query("ROLLBACK");} catch {}
        res.status(500).json({ error : err.message })
    }finally {
        client.release()
    }
})

export default router;