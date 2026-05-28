const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { submitPayment, getPaymentStatus, getPaymentHistory } = require("../controllers/paymentController");
const { auth } = require("../middleware/auth");
const { paymentLimiter } = require("../middleware/rateLimiter");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../../uploads/screenshots")),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only image files are allowed"), false);
    }
    cb(null, true);
  },
});

router.post("/submit", auth, paymentLimiter, upload.single("screenshot"), submitPayment);
router.get("/status", auth, getPaymentStatus);
router.get("/history", auth, getPaymentHistory);

module.exports = router;
