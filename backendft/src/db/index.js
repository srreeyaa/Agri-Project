import { Pool } from "pg"
import dotenv from "dotenv";
dotenv.config()

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

pool.on("connect" , () =>{
    console.log("PostgreSql Connected")
});

pool.on("error" , (err) =>{
    console.log("PostgreSQL Error")
});

export default pool
