const rateLimit = require("express-rate-limit");

// General API — generous limit to support dashboard polling (every 3s = ~20rpm per user)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,                 // 600 per 15 min = 40 rpm — enough for polling
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please slow down." },
  skip: (req) => ["/health", "/ready", "/live"].includes(req.path),
});

// Auth mutations only (login / register) — strict
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip,
  message: { success: false, message: "Too many attempts. Try again in 15 minutes." },
});

// Download — 20 per hour per IP (only counts when file actually exists)
const downloadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Download rate limit exceeded. Try again in 1 hour." },
  skip: (req) => {
    // Don't count against limit if bundle file is missing — server-side issue, not user abuse
    const fs = require("fs");
    const path = require("path");
    const bundlePath = process.env.BUNDLE_FILE_PATH ||
      path.join(__dirname, "../../uploads/bundle/bundle.zip");
    return !fs.existsSync(bundlePath);
  },
});

// Payment submission — 3 per hour per IP
const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many payment submissions. Try again in 1 hour." },
});

module.exports = { apiLimiter, authLimiter, downloadLimiter, paymentLimiter };
