const Coupon = require("../models/Coupon");
const { z } = require("zod");

// Validates a coupon code from the public payment page
exports.validateCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: "Coupon code is required" });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    
    if (!coupon || !coupon.isActive) {
      return res.status(404).json({ success: false, message: "Invalid or inactive coupon code" });
    }

    if (coupon.currentUses >= coupon.maxUses) {
      return res.status(400).json({ 
        success: false, 
        message: `Oops! Ye coupon already ${coupon.maxUses} log use kar chuke hain. Best of luck for next time!` 
      });
    }

    const originalPrice = 159;
    const discountAmount = (originalPrice * coupon.discountPercentage) / 100;
    const finalPrice = Math.round(originalPrice - discountAmount);

    res.json({
      success: true,
      message: "Coupon applied successfully!",
      data: {
        code: coupon.code,
        discountPercentage: coupon.discountPercentage,
        finalPrice,
        originalPrice
      }
    });
  } catch (err) {
    next(err);
  }
};

// Admin Endpoints
const createCouponSchema = z.object({
  code: z.string().min(3).max(20),
  discountPercentage: z.number().min(1).max(100),
  maxUses: z.number().min(1),
});

exports.createCoupon = async (req, res, next) => {
  try {
    const data = createCouponSchema.parse(req.body);
    data.code = data.code.toUpperCase();
    
    const existing = await Coupon.findOne({ code: data.code });
    if (existing) {
      return res.status(400).json({ success: false, message: "Coupon code already exists" });
    }

    const coupon = await Coupon.create(data);
    res.status(201).json({ success: true, message: "Coupon created", data: { coupon } });
  } catch (err) {
    if (err.name === "ZodError") {
      return res.status(400).json({ success: false, message: err.errors[0].message });
    }
    next(err);
  }
};

exports.getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, data: { coupons } });
  } catch (err) {
    next(err);
  }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }
    res.json({ success: true, message: "Coupon deleted successfully" });
  } catch (err) {
    next(err);
  }
};
