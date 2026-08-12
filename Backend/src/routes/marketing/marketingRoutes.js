import express from "express";
import {
  broadcastMarketingMessage,
  createAdminCoupon,
  getAdminCoupons,
  getAdminCouponUsage,
  getMarketingMessages,
  getPublicOfferById,
  getPublicOffers,
  updateAdminCoupon,
} from "../../controllers/marketing/marketingController.js";
import { protectAdmin, requireMainAdmin } from "../../middleware/auth/adminAuthMiddleware.js";
import { uploadMarketingImage } from "../../utils/uploads/marketingImageUpload.js";

const router = express.Router();

router.get("/public/offers", getPublicOffers);
router.get("/public/offers/:offerId", getPublicOfferById);
router.use(protectAdmin, requireMainAdmin);
router.route("/coupons").get(getAdminCoupons).post(createAdminCoupon);
router.get("/coupons/usage", getAdminCouponUsage);
router.put("/coupons/:couponId", updateAdminCoupon);
router.get("/messages", getMarketingMessages);
router.post("/messages", uploadMarketingImage, broadcastMarketingMessage);

export default router;
