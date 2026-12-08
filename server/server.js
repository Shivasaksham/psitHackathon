import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import connectDB from "./config/db.js"
import authRoutes from "./routes/authRoutes.js"
import eventRoutes from "./routes/eventRoutes.js"
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";


const app = express();


app.use(helmet());

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.use("/api/auth",authRoutes);
app.use("/api/events",eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);




app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "FestFlow API is running"
    });
});

const PORT = process.env.PORT || 5000;


const startServer= async()=>{
    await connectDB();
    app.listen(PORT, () => {
        console.log(`FestFlow server running on port ${PORT}`);
    });
};

startServer();