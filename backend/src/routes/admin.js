const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const adminAuth = require("../middleware/adminAuth");
const { authLimiter } = require("../middleware/rateLimiter");

router.post("/login", authLimiter, adminController.adminLogin);
router.post("/logout", adminController.adminLogout);

router.use(adminAuth);

router.get("/stats", adminController.getDashboardStats);
router.get("/users", adminController.getAllUsers);
router.get("/payments", adminController.getAllPayments);
router.post("/payments/bulk", adminController.bulkActionPayments);
router.patch("/payments/:id/approve", adminController.approvePayment);
router.patch("/payments/:id/reject", adminController.rejectPayment);

const couponController = require("../controllers/couponController");
router.post("/coupons", couponController.createCoupon);
router.get("/coupons", couponController.getCoupons);
router.delete("/coupons/:id", couponController.deleteCoupon);

module.exports = router;
