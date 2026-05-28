const { z } = require("zod");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const User = require("../models/User");
const Payment = require("../models/Payment");
const Download = require("../models/Download");
const { sendEmail, getReceiptTemplate } = require("../utils/email");

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

exports.adminLogin = async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const admin = await Admin.findOne({ email: data.email }).select("+password");

    if (!admin || !(await admin.comparePassword(data.password))) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, role: admin.role, isAdmin: true },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 8 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      message: "Admin logged in",
      data: { admin: { _id: admin._id, name: admin.name, email: admin.email, role: admin.role }, token },
    });
  } catch (err) {
    if (err.name === "ZodError") {
      return res.status(400).json({ success: false, message: err.errors[0].message });
    }
    next(err);
  }
};

exports.adminLogout = (req, res) => {
  res.cookie("adminToken", "", { expires: new Date(0), httpOnly: true });
  res.json({ success: true, message: "Logged out" });
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, paidUsers, pendingPayments, totalDownloads] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isPaid: true }),
      Payment.countDocuments({ status: "pending" }),
      Download.countDocuments(),
    ]);

    const revenue = paidUsers * 159;

    const recentPayments = await Payment.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("userId", "name email");

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const salesData = await Payment.aggregate([
      { $match: { status: "approved", createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: 159 },
          sales: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: { totalUsers, paidUsers, pendingPayments, totalDownloads, revenue, recentPayments, salesData },
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { search, isPaid, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (isPaid !== undefined) query.isPaid = isPaid === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.json({ success: true, data: { users: users.map((u) => u.toPublicJSON()), total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    next(err);
  }
};

exports.getAllPayments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [payments, total] = await Promise.all([
      Payment.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate("userId", "name email"),
      Payment.countDocuments(query),
    ]);

    res.json({ success: true, data: { payments, total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    next(err);
  }
};

exports.approvePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });
    if (payment.status !== "pending") {
      return res.status(400).json({ success: false, message: `Payment already ${payment.status}` });
    }

    payment.status = "approved";
    payment.approvedAt = new Date();
    await payment.save();

    const user = await User.findByIdAndUpdate(payment.userId, { isPaid: true, purchaseDate: new Date() }, { new: true });

    if (user) {
      sendEmail({
        to: user.email,
        subject: "Payment Approved! 🎉 - DevOps Mastery",
        html: getReceiptTemplate(user.name),
      }).catch(err => console.error("Receipt email error:", err));
    }

    res.json({ success: true, message: "Payment approved", data: { payment } });
  } catch (err) {
    next(err);
  }
};

exports.rejectPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });
    if (payment.status !== "pending") {
      return res.status(400).json({ success: false, message: `Payment already ${payment.status}` });
    }

    payment.status = "rejected";
    payment.rejectedAt = new Date();
    payment.rejectionReason = req.body.reason || "Payment could not be verified";
    await payment.save();

    res.json({ success: true, message: "Payment rejected", data: { payment } });
  } catch (err) {
    next(err);
  }
};

exports.bulkActionPayments = async (req, res, next) => {
  try {
    const { action, paymentIds } = req.body;
    if (!['approve', 'reject'].includes(action) || !Array.isArray(paymentIds)) {
      return res.status(400).json({ success: false, message: "Invalid payload" });
    }

    let successCount = 0;
    
    for (const id of paymentIds) {
      const payment = await Payment.findById(id);
      if (!payment || payment.status !== "pending") continue;

      if (action === "approve") {
        payment.status = "approved";
        payment.approvedAt = new Date();
        await payment.save();
        const user = await User.findByIdAndUpdate(payment.userId, { isPaid: true, purchaseDate: new Date() }, { new: true });
        if (user) {
          sendEmail({
            to: user.email,
            subject: "Payment Approved! 🎉 - DevOps Mastery",
            html: getReceiptTemplate(user.name),
          }).catch(console.error);
        }
      } else {
        payment.status = "rejected";
        payment.rejectedAt = new Date();
        payment.rejectionReason = "Bulk rejected by admin";
        await payment.save();
      }
      successCount++;
    }

    res.json({ success: true, message: `Successfully ${action}d ${successCount} payments` });
  } catch (err) {
    next(err);
  }
};
