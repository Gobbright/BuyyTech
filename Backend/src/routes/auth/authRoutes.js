import express from "express";
import {
  createDeliveryPartnerAccount,
  deleteUser,
  getDeliveryPartnerAccounts,
  getDemoAdmins,
  getProfile,
  getGiftCoupons,
  getAccountNotifications,
  getUsers,
  loginAdmin,
  quickLoginDeliveryPartner,
  requestLoginOtp,
  verifyLoginOtp,
  requestGoogleOnboardingOtp,
  verifyGoogleOnboardingOtp,
  completeGoogleOnboarding,
  changeAccountPassword,
  requestAccountPasswordOtp,
  requestPasswordResetOtp,
  requestRegisterOtp,
  resetPassword,
  verifyPasswordResetOtp,
  verifyAccountPasswordOtp,
  verifyRegisterOtp,
  updateProfile,
  updateAdminProfile,
  updateUser,
  getSavedAddresses,
  createSavedAddress,
  updateSavedAddress,
  deleteSavedAddress,
  markAccountNotificationRead,
  markAllAccountNotificationsRead,
} from "../../controllers/auth/authController.js";
import { protect } from "../../middleware/auth/authMiddleware.js";
import {
  protectAdmin,
  requireAdminPermission,
  requireMainAdmin,
} from "../../middleware/auth/adminAuthMiddleware.js";

const router = express.Router();

router.get("/demo-admins", getDemoAdmins);
router.post("/register", requestRegisterOtp);
router.post("/register/request-otp", requestRegisterOtp);
router.post("/register/verify-otp", verifyRegisterOtp);
router.post("/login", requestLoginOtp);
router.post("/login/request-otp", requestLoginOtp);
router.post("/login/verify-otp", verifyLoginOtp);
router.post("/google/request-otp", requestGoogleOnboardingOtp);
router.post("/google/verify-otp", verifyGoogleOnboardingOtp);
router.post("/google/complete", completeGoogleOnboarding);
router.post("/forgot-password/send-otp", requestPasswordResetOtp);
router.post("/forgot-password/verify-otp", verifyPasswordResetOtp);
router.post("/forgot-password/reset", resetPassword);
router.post("/admin/login", loginAdmin);
router.post("/admin/delivery-quick-login", quickLoginDeliveryPartner);
router.put("/admin/me", protectAdmin, updateAdminProfile);
router.route("/admin/delivery-partners")
  .get(protectAdmin, requireMainAdmin, getDeliveryPartnerAccounts)
  .post(protectAdmin, requireMainAdmin, createDeliveryPartnerAccount);
router.get("/users", protectAdmin, requireAdminPermission("users"), getUsers);
router.route("/users/:id")
  .put(protectAdmin, requireMainAdmin, updateUser)
  .delete(protectAdmin, requireMainAdmin, deleteUser);
router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfile);
router.post("/me/password/request-otp", protect, requestAccountPasswordOtp);
router.post("/me/password/verify-otp", protect, verifyAccountPasswordOtp);
router.put("/me/password", protect, changeAccountPassword);
router.get("/me/coupons", protect, getGiftCoupons);
router.get("/me/notifications", protect, getAccountNotifications);
router.put("/me/notifications/read-all", protect, markAllAccountNotificationsRead);
router.put("/me/notifications/:notificationId/read", protect, markAccountNotificationRead);
router.route("/me/addresses")
  .get(protect, getSavedAddresses)
  .post(protect, createSavedAddress);
router.route("/me/addresses/:addressId")
  .put(protect, updateSavedAddress)
  .delete(protect, deleteSavedAddress);

export default router;
