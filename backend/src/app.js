const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const rsvpRoutes = require("./routes/rsvpRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// middleware
app.use(cors());
app.use(express.json());

// health check
app.get("/api/health", (req, res)=>{
    res.status(200).json({
        success: true,
        message: "Meetup RSVP API is running",
    });
});

// DB Test
app.get("/api/db-test", async(req, res)=> {
    try{
        const [rows] = await db.query("SELECT 1 AS database_connection");

        res.status(200).json({
            success: true,
            message: "MySQL connection successful",
            result: rows[0],
        });
    }catch(error){
        console.error("Database connection error:", error);

        res.status(500).json({
            success: false,
            message: "MySQL connection failed",
        });
    }
});

// Authentication routes
app.use("/api/auth", authRoutes)

// Event routes
app.use("/api/events", eventRoutes);

// RSVP routes
app.use("/api", rsvpRoutes);

app.listen(PORT, ()=> {
    console.log(`Backend server running on http://localhost:${PORT}`);  
});