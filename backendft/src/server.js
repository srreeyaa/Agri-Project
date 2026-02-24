import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import pool from "./db/index.js"
import productionRoutes from "./routes/produce.routes.js"
import listingRoutes from "./routes/listing.routes.js";
import userRoutes from "./routes/user.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import warehouseRoutes from "./routes/warehouse.routes.js";
import warehouseBookingsRoutes from "./routes/warehouseBookings.routes.js";
import authRoute from "./routes/auth.route.js";

dotenv.config()
const PORT = process.env.PORT || 5000
const app = express()

// CORS Configuration - Allow frontend to communicate with backend
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'],
    credentials: true
}))

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`)
    next()
})

app.use(express.json())
app.use("/api/produce", productionRoutes)
app.use("/api/listings", listingRoutes)
app.use("/api/users", userRoutes)
app.use("/api/orders", ordersRoutes)
app.use("/api/warehouse", warehouseRoutes)
app.use("/api/warehouseBooking", warehouseBookingsRoutes)
app.use("/api/auth", authRoute)

app.get("/", (req, res) => {
    res.send("Backend is running")
});

app.get("/db-ping", async (req, res) => {
    try {
        const result = await pool.query("select NOW()")
        res.json({
            ok: true,
            time: result.rows[0].now
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

// Global error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err)
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    })
})

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

app.listen(PORT, () => {
    console.log(`Server Listening to ${PORT}`)
    console.log(`CORS enabled for frontend connections`)
});
