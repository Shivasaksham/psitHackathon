
import crypto from "crypto";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Transaction from "../models/Transaction.js";
import { getRazorpay, isRazorpayConfigured } from "../config/razorpay.js";

export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    // 1. Validate payment details
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment details are missing"
      });
    }

    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Payment gateway is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the server."
      });
    }
    const razorpay = getRazorpay();

    // 2. Find transaction
    const transaction = await Transaction.findOne({
      gatewayOrderId: razorpay_order_id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    // 3. Check ownership
    if (transaction.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized payment verification"
      });
    }

    // 4. Generate expected signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    // 5. Compare signatures safely
    const received = Buffer.from(razorpay_signature, "hex");
    const generated = Buffer.from(generatedSignature, "hex");

    if (
      received.length !== generated.length ||
      !crypto.timingSafeEqual(received, generated)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature"
      });
    }

    // 6. Check duplicate verification
    if (transaction.status === "successful") {
      if (transaction.gatewayPaymentId === razorpay_payment_id) {
        return res.status(200).json({
          success: true,
          message: "Payment already verified"
        });
      }

      return res.status(409).json({
        success: false,
        message: "Transaction already completed"
      });
    }

    // 7. Fetch actual payment from Razorpay
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== Math.round(transaction.amount * 100) ||
      payment.currency !== "INR" ||
      payment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment could not be verified"
      });
    }

    // 8. Update booking and transaction atomically
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const currentTransaction = await Transaction.findById(
          transaction._id
        ).session(session);

        if (!currentTransaction || currentTransaction.status !== "pending") {
          throw new Error("Transaction is no longer pending");
        }

        const booking = await Booking.findOne({
          transaction: currentTransaction._id,
          status: "pending"
        }).session(session);

        if (!booking) {
          throw new Error("Pending booking not found");
        }

        currentTransaction.status = "successful";
        currentTransaction.gatewayPaymentId = razorpay_payment_id;

        booking.status = "confirmed";

        await currentTransaction.save({ session });
        await booking.save({ session });
      });
    } finally {
      await session.endSession();
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and booking confirmed"
    });

  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed"
    });
  }
};
