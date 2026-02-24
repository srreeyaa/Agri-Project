import express from "express";
import pool from "../db/index.js"


const router = express.Router()

router.post("/" , async (req , res) =>{
        try{
            const { name , phone , role , base_location , region } = req.body;

            if(!name || !role){
                return res.status(400).json({ error : "Name and Role are required"});
            }
            if(!["FARMER" , "BUYER" ,"WAREHOUSE_OWNER"].includes(role)){
                return res.status(400).json({ error : "Role must be FARMER or BUYER"});
            }
            if(!region){
                return res.status(400).json({error : "Region is Required"})
            }

            const regionName = region.trim()

            const searchRes = await pool.query(
                `SELECT id FROM regions 
                 WHERE name = $1`,
                [regionName]
            )

            if(searchRes.rowCount === 0){
                return res.status(400).json({ error : "No region of given name exists"})
            }

            const regionID = searchRes.rows[0].id

            const result = await pool.query(
                `INSERT INTO users (name , phone , role , base_location ,region_id)
                 VALUES ($1 , $2 , $3 , $4 ,$5)
                 RETURNING *`,
                [name , phone ?? null , role , base_location ?? null , regionID]
            );
            res.status(201).json(result.rows[0]);
        } catch (err){
            res.status(500).json({error : err.message})
        }
});
// API REQ Format
// {
//   "name": "Erumely Cold Storage Owner",
//   "phone": "9991110001",
//   "role": "WAREHOUSE_OWNER",
//   "base_location": "Erumely Town",
//   "region": "Erumely"
// }


router.get("/" , async (req , res)=>{
        try{
            const { role } = req.query;
            if(role){
                const result = await pool.query(
                    `SELECT * FROM users WHERE role = $1 ORDER BY id DESC`,
                    [role]
                );
                return res.json(result.rows)
            }

            const result = await pool.query(`SELECT * FROM users ORDER BY id DESC`);
            res.json(result.rows);
        } catch (err){
            res.status(500).json({error : err.message})
        }
});

export default router;