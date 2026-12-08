import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    status: {
      type: String,
      enum: ["pending", "successful", "failed", "refunded"],
      default: "pending"
    },

    paymentGateway: {
      type: String,
      enum: ["razorpay"],
      default: "razorpay"
    },

    gatewayOrderId: {
      type: String,
      unique: true,
      sparse: true
    },

    gatewayPaymentId: {
      type: String,
      unique: true,
      sparse: true
    }
  },
  {
    timestamps: true
  }
);

const Transaction = mongoose.model("Transaction",transactionSchema);

export default Transaction;
