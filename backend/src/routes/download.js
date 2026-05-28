const express = require("express");
const router = express.Router();
const { downloadBundle, getDownloadInfo } = require("../controllers/downloadController");
const { auth, requirePaid } = require("../middleware/auth");
const { downloadLimiter } = require("../middleware/rateLimiter");

router.get("/bundle", auth, requirePaid, downloadLimiter, downloadBundle);
router.get("/info", auth, getDownloadInfo);

module.exports = router;
