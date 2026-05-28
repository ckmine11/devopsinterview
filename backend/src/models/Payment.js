const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    utr: {
      type: String,
      required: [true, "UTR number is required"],
      trim: true,
      unique: true,   // ✅ No duplicate UTR across all payments
      index: true,
    },
    transactionId: {
      type: String,
      required: [true, "Transaction ID is required"],
      trim: true,
      unique: true,   // ✅ No duplicate Transaction ID
      index: true,
    },
    screenshotPath: {
      type: String,
      default: null,
    },
    screenshotHash: {
      type: String,
      default: null,
      index: true,    // ✅ Detect duplicate screenshot files
    },
    amount: {
      type: Number,
      default: 159,
    },
    couponCode: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    telegramMessageId: {
      type: Number,
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    rejectedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
