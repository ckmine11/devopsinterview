const { z } = require("zod");
const crypto = require("crypto");
const User = require("../models/User");
const { signToken, setCookieToken, clearCookie } = require("../utils/helpers");
const { sendEmail, getWelcomeTemplate, getPasswordResetTemplate } = require("../utils/email");

const registerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

exports.register = async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await User.findOne({ email: data.email });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    const user = await User.create(data);
    const token = signToken(user._id);
    setCookieToken(res, token);

    // Send Welcome Email
    sendEmail({
      to: user.email,
      subject: "Welcome to DevOps Mastery! 🚀",
      html: getWelcomeTemplate(user.name),
    }).catch(err => console.error("Welcome email error:", err));

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: { user: user.toPublicJSON(), token },
    });
  } catch (err) {
    if (err.name === "ZodError") {
      return res.status(400).json({ success: false, message: err.errors[0].message });
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);

    const user = await User.findOne({ email: data.email }).select("+password");
    if (!user || !(await user.comparePassword(data.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = signToken(user._id);
    setCookieToken(res, token);

    res.json({
      success: true,
      message: "Logged in successfully",
      data: { user: user.toPublicJSON(), token },
    });
  } catch (err) {
    if (err.name === "ZodError") {
      return res.status(400).json({ success: false, message: err.errors[0].message });
    }
    next(err);
  }
};

exports.logout = (req, res) => {
  clearCookie(res);
  res.json({ success: true, message: "Logged out successfully" });
};

exports.me = async (req, res) => {
  res.json({ success: true, data: { user: req.user.toPublicJSON() } });
};

exports.refreshUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, data: { user: user.toPublicJSON() } });
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) {
      // Return 200 even if not found to prevent email enumeration
      return res.json({ success: true, message: "If that email is registered, a reset link has been sent." });
    }

    // Generate token
    const resetToken = crypto.randomBytes(32).toString("hex");
    
    // Hash token and set to resetPasswordToken field (save hashed version in DB)
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour

    await user.save({ validateBeforeSave: false });

    // Create reset URL
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:8081";
    const resetUrl = `${frontendUrl}/auth/reset-password?token=${resetToken}`;

    // Send email
    const emailSent = await sendEmail({
      to: user.email,
      subject: "Password Reset Request - DevOps Mastery",
      html: getPasswordResetTemplate(user.name, resetUrl),
    });

    if (!emailSent) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      return res.status(500).json({ success: false, message: "There was an error sending the email. Try again later!" });
    }

    res.json({ success: true, message: "Reset link sent to email!" });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ success: false, message: "Token and new password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    // Get hashed token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: "Token is invalid or has expired" });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    // Log user in automatically
    const authToken = signToken(user._id);
    setCookieToken(res, authToken);

    res.json({
      success: true,
      message: "Password reset successfully",
      data: { user: user.toPublicJSON(), token: authToken },
    });
  } catch (err) {
    next(err);
  }
};
