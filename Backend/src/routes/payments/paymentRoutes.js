import express from "express";
import {
  createRazorpayCheckoutOrder,
  getPaymentSettings,
  getPaymentTransactions,
  updatePaymentSettings,
  validateCheckoutCoupon,
  verifyRazorpayPayment,
} from "../../controllers/payments/paymentController.js";

import { protect } from "../../middleware/auth/authMiddleware.js";
import { protectAdmin, requireAdminPermission } from "../../middleware/auth/adminAuthMiddleware.js";

const router = express.Router();

router.route("/settings")
  .get(protectAdmin, requireAdminPermission("payments"), getPaymentSettings)
  .put(protectAdmin, requireAdminPermission("payments"), updatePaymentSettings);
router.get("/transactions", protectAdmin, requireAdminPermission("payments"), getPaymentTransactions);
router.post("/coupons/validate", protect, validateCheckoutCoupon);
router.post("/razorpay/create-order", protect, createRazorpayCheckoutOrder);
router.post("/razorpay/verify", protect, verifyRazorpayPayment);


export default router;
