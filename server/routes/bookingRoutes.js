import express from "express";
import { createBooking, getMyBookings } from "../controllers/bookingController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/mine", protect, getMyBookings);
router.post("/", protect, createBooking);

export default router;