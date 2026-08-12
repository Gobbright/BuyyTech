import express from "express";
import {

  assignDeliveryPartner,
  cancelMyOrder,
  deleteOrder,
  getDeliveryOrders,
  getDeliveryPartners,
  getMyOrders,
  getOrderById,
  getOrders,
  getReturnRequests,
  requestDeliveryOtp,
  requestReturnReplacement,
  sendInvoiceToCustomer,
  updateOrder,
  updateDeliveryStatus,
  updateReturnRequest,
  verifyDeliveryOtp,
} from "../../controllers/orders/orderController.js";
import { uploadReturnMedia } from "../../utils/uploads/returnMediaUpload.js";
import { protect } from "../../middleware/auth/authMiddleware.js";
import {
  protectAdmin,
  requireAdminPermission,
  requireDeliveryPartner,
} from "../../middleware/auth/adminAuthMiddleware.js";

const router = express.Router();
const adminOrders = [protectAdmin, requireAdminPermission("orders")];
const deliveryOrders = [protectAdmin, requireAdminPermission("orders", "delivery")];

router.get("/", ...adminOrders, getOrders);

router.get("/my", protect, getMyOrders);
router.get("/returns", ...adminOrders, getReturnRequests);
router.get("/delivery-partners", ...adminOrders, getDeliveryPartners);
router.get("/delivery", ...deliveryOrders, getDeliveryOrders);
router.put("/:id/assign-delivery", ...adminOrders, assignDeliveryPartner);
router.post("/:id/delivery-otp/send", ...deliveryOrders, requireDeliveryPartner, requestDeliveryOtp);
router.post("/:id/delivery-otp/verify", ...deliveryOrders, requireDeliveryPartner, verifyDeliveryOtp);
router.put("/:id/delivery-status", ...deliveryOrders, requireDeliveryPartner, updateDeliveryStatus);
router.post("/:id/send-invoice", ...adminOrders, sendInvoiceToCustomer);
router.post("/:id/cancel", protect, cancelMyOrder);
router.post("/:id/return-request", protect, uploadReturnMedia, requestReturnReplacement);
router.put("/:id/return-request", ...adminOrders, updateReturnRequest);
router.get("/:id", protect, getOrderById);
router.put("/:id", ...adminOrders, updateOrder);
router.delete("/:id", ...adminOrders, deleteOrder);

export default router;
