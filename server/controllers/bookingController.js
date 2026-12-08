
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import Transaction from "../models/Transaction.js";
import { getRazorpay, isRazorpayConfigured } from "../config/razorpay.js";
import crypto from "crypto";

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate("event")
      .populate("transaction", "transactionId amount status paymentGateway createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error("Fetch bookings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bookings"
    });
  }
};

export const createBooking = async (req, res) => {
  try {
    const { eventId, numberOfTickets } = req.body;

    // 1. Validate input
    if (
      !eventId ||
      !Number.isSafeInteger(numberOfTickets) ||
      numberOfTickets < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid event ID and ticket quantity are required"
      });
    }

    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Payment gateway is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the server."
      });
    }
    const razorpay = getRazorpay();

    // 2. Find event and reserve seats atomically
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: { $gte: numberOfTickets }
      },
      {
        $inc: { availableSeats: -numberOfTickets }
      },
      { new: true }
    );

    if (!event) {
      return res.status(400).json({
        success: false,
        message: "Event not found or insufficient seats"
      });
    }

    // 3. Calculate amount on the backend
    const totalAmount = event.price * numberOfTickets;
    const bookingId = `BOOK_${crypto.randomUUID().replace(/-/g, "")}`;

    let booking;

    try {
      // 4. Create pending booking
      booking = await Booking.create({
        bookingId,
        user: req.user.id,
        event: event._id,
        numberOfTickets,
        totalAmount,
        status: "pending"
      });

      // 5. Create Razorpay order
      const order = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: "INR",
        receipt: bookingId
      });

      // 6. Create pending transaction
      const transaction = await Transaction.create({
        transactionId: `TXN_${crypto.randomUUID()}`,
        user: req.user.id,
        event: event._id,
        amount: totalAmount,
        status: "pending",
        gatewayOrderId: order.id
      });

      // 7. Link transaction with booking
      booking.transaction = transaction._id;
      await booking.save();

      return res.status(201).json({
        success: true,
        message: "Booking initiated",
        bookingId: booking.bookingId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID
      });

    } catch (error) {
      // Compensate for failures and release reserved seats
      if (booking) {
        await Booking.findByIdAndDelete(booking._id);
      }

      await Event.updateOne(
        { _id: event._id },
        { $inc: { availableSeats: numberOfTickets } }
      );

      throw error;
    }

  } catch (error) {
    console.error("Booking error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create booking"
    });
  }
};
