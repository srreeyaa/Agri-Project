import express from "express"
import pool from "../db/index.js"
import {getCurrentMarketPrice} from "../services/marketPrice.service.js";
const router = express.Router();

router.get("/", async (req,res)=>{
    try{
        const result = await pool.query("SELECT * FROM produce ORDER BY id DESC")
        res.json(result.rows)
    }catch (err){
        res.status(500).json({
            error : err.message
        })
    }
});

router.post("/" , async (req,res)=>{
   try{
       const { name , category } = req.body
       if(!name || !category){
           return res.status(400).json("Name and Category cant be empty");
       }
       if(!["FRUITS" , "VEGETABLE"].includes(category.trim())){
           return res.status(400).json({ error : "Role must be FARMER or BUYER "});
       }
       const result = await pool.query(
           `INSERT into produce 
            ( name , category) values ($1 , $2)
            RETURNING *`,
           [name , category]
       );
       res.json({
           result : result.rows
       })
   } catch (err){
       res.status(500).json({error : err.message})
   }
//    {
//     "name" : "Onion",
//     "category" : "VEGETABLE"
// }
});

router.get("/price", async (req,res)=>{
    try{
            const name = req.query.name;
            if (!name) return res.status(400).json({ error: "name query is required" });

            const result  = await getCurrentMarketPrice(name);
            console.log(result)
            if(!result){
                return res.status(404).json({error : "Price Not Found For produce name"});
            }
            res.json({ name, price: result});

    }catch (err){
        res.status(500).json({error : err.message})
    }
})

export default router;