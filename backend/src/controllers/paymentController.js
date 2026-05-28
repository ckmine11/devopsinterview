const { z } = require("zod");
const crypto = require("crypto");
const fs = require("fs");
const Payment = require("../models/Payment");
const { sendPaymentNotification } = require("../telegram/bot");

const submitSchema = z.object({
  utr: z
    .string()
    .min(6, "UTR must be at least 6 characters")
    .max(30, "UTR too long")
    .trim()
    .regex(/^[A-Za-z0-9]+$/, "UTR must be alphanumeric only"),
  transactionId: z
    .string()
    .min(4, "Transaction ID too short")
    .max(50, "Transaction ID too long")
    .trim()
    .regex(/^[A-Za-z0-9]+$/, "Transaction ID must be alphanumeric only"),
  couponCode: z.string().optional(),
});

// Compute MD5 hash of a file for duplicate screenshot detection
const fileHash = (filePath) => {
  try {
    const buf = fs.readFileSync(filePath);
    return crypto.createHash("md5").update(buf).digest("hex");
  } catch {
    return null;
  }
};

exports.submitPayment = async (req, res, next) => {
  try {
    // ── 1. Check if this user already has a pending/approved payment ──
    const existing = await Payment.findOne({
      userId: req.user._id,
      status: { $in: ["pending", "approved"] },
    });
    if (existing) {
      if (existing.status === "approved") {
        return res.status(400).json({ success: false, message: "You have already purchased this bundle" });
      }
      return res.status(400).json({
        success: false,
        message: "You already have a pending payment. Please wait for verification.",
        data: { paymentId: existing._id, status: existing.status },
      });
    }

    // ── 2. Validate input ────────────────────────────────────────────
    const data = submitSchema.parse(req.body);
    const screenshotPath = req.file ? req.file.path : null;

    // ── 3. Duplicate UTR check ───────────────────────────────────────
    const utrExists = await Payment.findOne({ utr: data.utr });
    if (utrExists) {
      // Clean up uploaded file if rejected
      if (screenshotPath) fs.unlink(screenshotPath, () => {});
      return res.status(409).json({
        success: false,
        message: "⚠️ This UTR number has already been submitted. Each UTR can only be used once.",
      });
    }

    // ── 4. Duplicate Transaction ID check ───────────────────────────
    const tidExists = await Payment.findOne({ transactionId: data.transactionId });
    if (tidExists) {
      if (screenshotPath) fs.unlink(screenshotPath, () => {});
      return res.status(409).json({
        success: false,
        message: "⚠️ This Transaction ID has already been submitted. Each transaction can only be used once.",
      });
    }

    // ── 5. Duplicate screenshot check ───────────────────────────────
    let hash = null;
    if (screenshotPath) {
      hash = fileHash(screenshotPath);
      if (hash) {
        const hashExists = await Payment.findOne({ screenshotHash: hash });
        if (hashExists) {
          fs.unlink(screenshotPath, () => {});
          return res.status(409).json({
            success: false,
            message: "⚠️ This screenshot has already been used in a previous payment submission.",
          });
        }
      }
    }

    // ── 5.5 Validate and Apply Coupon ──────────────────────────────
    let finalAmount = 159;
    let appliedCoupon = null;
    
    if (data.couponCode) {
      const Coupon = require("../models/Coupon");
      const coupon = await Coupon.findOne({ code: data.couponCode.toUpperCase() });
      if (coupon && coupon.isActive && coupon.currentUses < coupon.maxUses) {
        const discountAmount = (159 * coupon.discountPercentage) / 100;
        finalAmount = Math.round(159 - discountAmount);
        appliedCoupon = coupon.code;
        
        coupon.currentUses += 1;
        await coupon.save();
      }
    }

    // ── 6. Create payment record ─────────────────────────────────────
    const payment = await Payment.create({
      userId: req.user._id,
      utr: data.utr,
      transactionId: data.transactionId,
      screenshotPath,
      screenshotHash: hash,
      amount: finalAmount,
      couponCode: appliedCoupon,
      status: "pending",
    });

    // ── 7. Send Telegram notification (with photo if uploaded) ───────
    const msgId = await sendPaymentNotification({
      paymentId: payment._id.toString(),
      userName: req.user.name,
      email: req.user.email,
      utr: data.utr,
      transactionId: data.transactionId,
      screenshotPath,
    });

    if (msgId) {
      payment.telegramMessageId = msgId;
      await payment.save();
    }

    res.status(201).json({
      success: true,
      message: "Payment submitted! Waiting for admin verification.",
      data: { paymentId: payment._id, status: "pending" },
    });
  } catch (err) {
    if (err.name === "ZodError") {
      return res.status(400).json({ success: false, message: err.errors[0].message });
    }
    // MongoDB duplicate key error (fallback)
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0];
      const label = field === "utr" ? "UTR number" : field === "transactionId" ? "Transaction ID" : "value";
      return res.status(409).json({
        success: false,
        message: `⚠️ This ${label} has already been submitted. Please check and try again.`,
      });
    }
    next(err);
  }
};

exports.getPaymentStatus = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    if (!payment) {
      return res.json({ success: true, data: { status: "none", payment: null } });
    }
    res.json({
      success: true,
      data: {
        status: payment.status,
        payment: {
          _id: payment._id,
          utr: payment.utr,
          transactionId: payment.transactionId,
          amount: payment.amount,
          status: payment.status,
          createdAt: payment.createdAt,
          approvedAt: payment.approvedAt,
          rejectedAt: payment.rejectedAt,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select("-screenshotPath -screenshotHash -telegramMessageId");
    res.json({ success: true, data: { payments } });
  } catch (err) {
    next(err);
  }
};
