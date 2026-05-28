const express = require("express");
const router = express.Router();
const { register, login, logout, me, refreshUser, forgotPassword, resetPassword } = require("../controllers/authController");
const { auth } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/logout", logout);
router.get("/me", auth, me);
router.get("/refresh", auth, refreshUser);

router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);

module.exports = router;
