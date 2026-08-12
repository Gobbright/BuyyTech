import crypto from "crypto";
import mongoose from "mongoose";
import asyncHandler from "../../middleware/asyncHandler.js";
import Order from "../../models/orders/Order.js";
import AdminUser from "../../models/auth/AdminUser.js";
import { hashPassword, verifyPassword } from "../../utils/auth/password.js";
import {
  sendDeliveryOtpMail,
  sendOrderBillMail,
  sendOrderConfirmationMail,
  sendOrderNotificationMail,
  sendOrderStatusMail,
} from "../../utils/mail/mailer.js";
import { findProductById, productStockForSize } from "../products/productController.js";
import { addCustomerNotification } from "../../utils/notifications/customerNotifications.js";
import { applyCouponToSubtotal } from "../../utils/coupons/couponPricing.js";
import { deleteGridFsMediaMany } from "../../utils/uploads/gridFsMedia.js";
import {
  calculateDeliveryPlan as buildDeliveryPlan,
  deriveDeliveryStatus as fallbackDeliveryStatus,
} from "../../utils/orders/deliveryPlan.js";

const allowedStatuses = new Set(["Pending", "Confirmed", "Cancelled"]);
const allowedPaymentStatuses = new Set(["Pending", "Verified", "Failed", "Refunded"]);
const returnStatuses = new Set(["Requested", "Approved", "Rejected", "Picked Up", "Completed"]);
const deliveryStatuses = new Set(["Picked Up", "Undelivered", "Returned"]);
const CANCELLATION_WINDOW_MS = 24 * 60 * 60 * 1000;
const badRequest = (message) => Object.assign(new Error(message), { statusCode: 400 });
const cleanText = (value, maxLength = 500) => String(value || "").trim().slice(0, maxLength);
const createOrderCode = async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = `BT-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`;
    if (!(await Order.exists({ orderCode: code }))) return code;
  }
  throw new Error("Could not allocate a unique order number. Please retry.");
};

const assertAssignedDeliveryPartner = (order, admin) => {
  if (!order.deliveryPartnerId || String(order.deliveryPartnerId) !== String(admin._id)) {
    const error = new Error("This delivery is not assigned to your partner account.");
    error.statusCode = 403;
    throw error;
  }
};

const deliveryPartnerView = (order) => ({
  _id: order._id,
  orderCode: order.orderCode,
  customer: order.customer,
  phone: order.phone,
  address: order.address,
  deliveryState: order.deliveryState,
  items: (order.items || []).map((item) => ({
    productId: item.productId,
    productCode: item.productCode,
    quantity: item.quantity,
    size: item.size,
  })),
  status: order.status,
  deliveryStatus: fallbackDeliveryStatus(order),
  deliveryPartnerId: order.deliveryPartnerId,
  deliveryDays: order.deliveryDays,
  estimatedDeliveryAt: order.estimatedDeliveryAt,
  deliveryAssignedAt: order.deliveryAssignedAt,
  shippedAt: order.shippedAt,
  deliveryOtpSentAt: order.deliveryOtpSentAt,
  deliveryOtpVerifiedAt: order.deliveryOtpVerifiedAt,
  deliveryAttempts: order.deliveryAttempts,
  lastDeliveryAttemptAt: order.lastDeliveryAttemptAt,
  deliveredAt: order.deliveredAt,
  returnRequest: order.returnRequest
    ? {
        type: order.returnRequest.type,
        status: order.returnRequest.status,
        pickupAddress: order.returnRequest.pickupAddress,
      }
    : null,
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

const sendInvoiceAndRecord = async (order, sentBy) => {
  try {
    await sendOrderBillMail({ to: order.email, order });
    order.invoiceSentAt = new Date();
    order.invoiceSentBy = sentBy;
    order.invoiceSendCount = Number(order.invoiceSendCount || 0) + 1;
    order.invoiceLastError = "";
    await order.save();
    addCustomerNotification({
      userId: order.userId,
      title: "Invoice emailed",
      message: `Invoice for order ${order.orderCode} was sent to ${order.email}.`,
      type: "order",
      link: "/account/orders",
    }).catch((error) => {
      console.error(`Invoice notification failed for ${order.orderCode}:`, error.message);
    });
    return { sent: true, error: null };
  } catch (error) {
    order.invoiceLastError = cleanText(error.message || "Invoice email failed.", 300);
    await order.save();
    return { sent: false, error };
  }
};

export const buildValidatedCheckout = async (body, user) => {
  const requestedItems = Array.isArray(body.items) ? body.items : [];
  if (!requestedItems.length || requestedItems.length > 25) {
    throw badRequest("Order must contain between 1 and 25 products.");
  }

  const items = [];
  for (const requestedItem of requestedItems) {
    const identifier = requestedItem.productId || requestedItem.id || requestedItem.productCode || requestedItem.slug;
    const product = await findProductById(identifier, { status: 1 });
    if (!product) throw badRequest("One of the selected products is no longer available.");

    const quantity = Math.max(1, Math.min(10, Number.parseInt(requestedItem.quantity || 1, 10)));
    const allowedSizes = String(product.size || "M").split(",").map((value) => value.trim()).filter(Boolean);
    const requestedSize = cleanText(requestedItem.size, 30);
    const selectedSize = allowedSizes.includes(requestedSize) ? requestedSize : allowedSizes[0] || "M";
    const availableStock = productStockForSize(product, selectedSize);
    if (quantity > availableStock) {
      throw badRequest(`${product.name}${selectedSize ? ` size ${selectedSize}` : ""} has only ${availableStock} item(s) in stock.`);
    }

    items.push({
      productId: product._id,
      productCode: product.productCode,
      slug: product._id.toString(),
      name: product.name,
      category: product.category,
      subcategory: product.subcategory,
      image: product.image || product.images?.[0] || "",
      price: Number(product.price),
      quantity,
      size: selectedSize,
      color: "Default",
      lineTotal: Number(product.price) * quantity,
    });
  }

  const subtotal = items.reduce((total, item) => total + item.lineTotal, 0);
  const couponPricing = await applyCouponToSubtotal(body.couponCode, subtotal);
  const now = new Date();
  const customer = cleanText(body.customer || user.name, 120) || cleanText(user.name, 120);
  const rawPhone = String(body.phone || user.phone || "").replace(/\D/g, "");
  const phone = rawPhone.length === 12 && rawPhone.startsWith("91") ? rawPhone.slice(2) : rawPhone;
  const pincode = String(body.pincode || "").replace(/\D/g, "").slice(0, 6);
  const addressLine1 = cleanText(body.addressLine1, 300);
  const addressLine2 = cleanText(body.addressLine2, 300);
  const deliveryArea = cleanText(body.deliveryArea, 120);
  const deliveryDistrict = cleanText(body.deliveryDistrict, 120);
  const deliveryState = cleanText(body.deliveryState, 80);
  if (customer.length < 2) throw badRequest("Delivery name is required.");
  if (!/^[6-9]\d{9}$/.test(phone)) throw badRequest("Enter a valid 10-digit Indian mobile number.");
  if (!/^[1-9]\d{5}$/.test(pincode)) throw badRequest("Enter a valid 6-digit Indian pincode.");
  if (!addressLine1 || !addressLine2) throw badRequest("Address Line 1 and Address Line 2 are required.");
  if (!deliveryArea || !deliveryDistrict || !deliveryState) {
    throw badRequest("Delivery area, district, and state are required.");
  }
  const address = [
    addressLine1,
    addressLine2,
    deliveryArea,
    deliveryDistrict,
    `${deliveryState} - ${pincode}`,
  ].join(", ");
  const deliveryPlan = buildDeliveryPlan(deliveryState, address, now);

  return {
    userId: user._id,
    email: user.email,
    customer,
    phone,
    address,
    addressLine1,
    addressLine2,
    pincode,
    deliveryArea,
    deliveryDistrict,
    deliveryState,
    ...deliveryPlan,
    category: [...new Set(items.map((item) => item.category))].join(", "),
    product: items.map((item) => `${item.name} (${item.productCode}) x ${item.quantity}`).join(", "),
    items,
    ...couponPricing,
    date: now.toISOString().slice(0, 10),
    time: now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
  };
};

export const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .populate("deliveryPartnerId", "name email role")
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, data: orders });
});

export const getDeliveryPartners = asyncHandler(async (req, res) => {
  const partners = await AdminUser.find({ role: "delivery_partner", status: 1, jwtAuth: true })
    .select("_id name email")
    .sort({ name: 1 })
    .lean();
  res.json({ success: true, data: partners });
});

export const getDeliveryOrders = asyncHandler(async (req, res) => {
  const view = cleanText(req.query.view || "today", 30).toLowerCase();
  const partnerScoped = req.admin.role === "delivery_partner";
  const baseFilter = {
    paymentStatus: "Verified",
    ...(partnerScoped ? { deliveryPartnerId: req.admin._id } : {}),
    $or: [
      { status: { $in: ["Confirmed", "Shipped", "Delivered"] } },
      { deliveryStatus: { $in: ["Undelivered", "Returned"] } },
      { "returnRequest.status": { $in: ["Approved", "Picked Up"] } },
    ],
  };
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  let filter = baseFilter;

  if (view === "today") {
    filter = {
      $and: [
        baseFilter,
        {
          $or: [
            { deliveryStatus: { $in: ["Ready for Pickup", "Picked Up", "Out for Delivery"] } },
            { estimatedDeliveryAt: { $lte: endOfToday }, deliveryStatus: "Undelivered" },
            { deliveryAssignedAt: { $gte: startOfToday, $lte: endOfToday } },
            { deliveredAt: { $gte: startOfToday, $lte: endOfToday } },
          ],
        },
      ],
    };
  } else if (view === "undelivered") {
    filter = { ...baseFilter, deliveryStatus: "Undelivered" };
  } else if (view === "returns") {
    filter = {
      $and: [
        baseFilter,
        {
          $or: [
            { deliveryStatus: "Returned" },
            { "returnRequest.status": { $in: ["Approved", "Picked Up"] } },
          ],
        },
      ],
    };
  }

  const orders = await Order.find(filter).sort({ estimatedDeliveryAt: 1, createdAt: -1 }).lean();
  const data = orders.map((order) => {
    const deliveryPlan = buildDeliveryPlan(order.deliveryState, order.address, order.createdAt);
    const normalizedOrder = {
      ...order,
      deliveryStatus: fallbackDeliveryStatus(order),
      deliveryDays: order.deliveryDays || deliveryPlan.deliveryDays,
      estimatedDeliveryAt: order.estimatedDeliveryAt || deliveryPlan.estimatedDeliveryAt,
    };
    return partnerScoped ? deliveryPartnerView(normalizedOrder) : normalizedOrder;
  });
  res.json({ success: true, data });
});
export const getReturnRequests = asyncHandler(async (req, res) => {
  const orders = await Order.find({ returnRequest: { $ne: null } }).sort({ "returnRequest.requestedAt": -1 }).lean();
  res.json({ success: true, data: orders });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const identifier = cleanText(req.params.id, 100);
  const orderFilter = mongoose.isValidObjectId(identifier)
    ? { $or: [{ _id: identifier }, { orderCode: identifier }] }
    : { orderCode: identifier };
  const order = await Order.findOne({ ...orderFilter, userId: req.user._id }).lean();
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  res.json({ success: true, data: order });
});

export const sendInvoiceToCustomer = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (!order.email) throw badRequest("Customer email is unavailable for this order.");
  if (order.paymentStatus !== "Verified") {
    throw badRequest("Invoice email is available only for verified paid orders.");
  }

  const result = await sendInvoiceAndRecord(order, `admin:${req.admin.email}`);
  if (!result.sent) {
    const error = new Error(result.error?.message || "Invoice email could not be sent.");
    error.statusCode = 502;
    throw error;
  }
  res.json({
    success: true,
    data: order,
    message: `Invoice sent successfully to ${order.email}.`,
  });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (!["Pending", "Confirmed"].includes(order.status) || order.deliveryPartnerId) {
    throw badRequest("This order can no longer be cancelled because processing or delivery has started.");
  }
  const cancellationDeadline = new Date(order.createdAt).getTime() + CANCELLATION_WINDOW_MS;
  if (!Number.isFinite(cancellationDeadline) || Date.now() > cancellationDeadline) {
    throw badRequest("The 24-hour cancellation window has closed.");
  }

  const previousStatus = order.status;
  order.status = "Cancelled";
  order.deliveryStatus = "Cancelled";
  order.cancelledAt = new Date();
  order.cancelledBy = "customer";
  order.cancellationReason = cleanText(req.body.reason || "Cancelled by customer within 24 hours", 300);
  order.deliveryPartnerId = null;
  order.deliveryAssignedAt = null;
  order.statusHistory.push({ status: "Cancelled", changedBy: `customer:${req.user.email}` });
  await order.save();

  if (order.email) {
    sendOrderStatusMail({ to: order.email, order, previousStatus }).catch((error) => {
      console.error(`Order cancellation mail failed for ${order.orderCode}:`, error.message);
    });
  }
  addCustomerNotification({
    userId: order.userId,
    title: "Order cancelled",
    message: order.paymentStatus === "Verified"
      ? `Order ${order.orderCode} was cancelled. The paid amount is now ready for admin refund review.`
      : `Order ${order.orderCode} was cancelled successfully.`,
    type: "order",
    link: "/account/orders",
  }).catch((error) => {
    console.error(`Cancellation notification failed for ${order.orderCode}:`, error.message);
  });

  res.json({
    success: true,
    data: order,
    message: order.paymentStatus === "Verified"
      ? "Order cancelled within 24 hours. Refund processing will be reviewed by admin."
      : "Order cancelled successfully.",
  });
});

export const updateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  const previousStatus = order.status;
  if (req.body.paymentStatus !== undefined && req.body.paymentStatus !== order.paymentStatus) {
    throw badRequest("Payment status is managed only by verified Razorpay events.");
  }
  if (req.body.paymentMethod !== undefined && req.body.paymentMethod !== order.paymentMethod) {
    throw badRequest("Payment method is managed only by the payment gateway.");
  }
  if (req.body.status !== undefined) {
    const status = cleanText(req.body.status, 30);
    if (status === "Delivered") throw badRequest("Use delivery OTP verification to mark an order Delivered.");
    if (status === "Shipped" || status === "Packed") {
      throw badRequest("Assign a delivery partner. Only that partner can mark the package Picked Up.");
    }
    if (!allowedStatuses.has(status)) throw badRequest("Invalid order status.");
    if (["Shipped", "Delivered"].includes(order.status) && status !== order.status) {
      throw badRequest("A picked-up or delivered order cannot be moved backwards by admin.");
    }
    if (status === "Confirmed" && order.paymentStatus !== "Verified") {
      throw badRequest("Unpaid orders cannot be confirmed.");
    }
    order.status = status;
    if (status !== previousStatus) order.statusHistory.push({ status, changedBy: `admin:${req.admin.email}` });
    if (!order.estimatedDeliveryAt) {
      const plan = buildDeliveryPlan(order.deliveryState, order.address, order.createdAt);
      order.deliveryDays = plan.deliveryDays;
      order.estimatedDeliveryAt = plan.estimatedDeliveryAt;
    }
    if (status === "Confirmed") order.deliveryStatus = "Awaiting Partner Assignment";
    if (status === "Cancelled") {
      order.deliveryStatus = "Cancelled";
      order.cancelledAt = new Date();
      order.cancelledBy = "admin";
      order.cancellationReason = cleanText(req.body.cancellationReason || "Cancelled by admin", 300);
      order.deliveryPartnerId = null;
      order.deliveryAssignedAt = null;
    }
  }
  await order.save();

  if (order.email && order.status !== previousStatus) {
    sendOrderStatusMail({ to: order.email, order, previousStatus }).catch((error) => {
      console.error(`Order status mail failed for ${order.orderCode}:`, error.message);
    });
    addCustomerNotification({
      userId: order.userId,
      title: `Order ${order.status}`,
      message: `Your order ${order.orderCode} status changed from ${previousStatus} to ${order.status}.`,
      type: order.status === "Cancelled" ? "order" : "delivery",
      link: "/account/orders",
    }).catch((error) => {
      console.error(`Customer notification failed for ${order.orderCode}:`, error.message);
    });
  }
  if (order.email && order.status === "Confirmed" && order.paymentStatus === "Verified" && previousStatus !== "Confirmed") {
    sendOrderConfirmationMail({ to: order.email, order }).catch((error) => {
      console.error(`Order confirmation mail failed for ${order.orderCode}:`, error.message);
    });
  }
  res.json({ success: true, data: order });
});

export const assignDeliveryPartner = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.paymentStatus !== "Verified" || !["Confirmed", "Shipped"].includes(order.status)) {
    throw badRequest("Only a paid Confirmed order can be assigned and marked Shipped.");
  }
  if (["Picked Up", "Out for Delivery", "Delivered"].includes(order.deliveryStatus)) {
    throw badRequest("This order can no longer be reassigned after pickup.");
  }

  const partnerId = cleanText(req.body.deliveryPartnerId, 100);
  if (!mongoose.isValidObjectId(partnerId)) throw badRequest("Choose a valid delivery partner.");
  const partner = await AdminUser.findOne({
    _id: partnerId,
    role: "delivery_partner",
    status: 1,
    jwtAuth: true,
  }).select("_id name email role");
  if (!partner) throw badRequest("Selected delivery partner is not active.");

  const isReassignment = Boolean(order.deliveryPartnerId) && String(order.deliveryPartnerId) !== String(partner._id);
  const previousStatus = order.status;
  order.deliveryPartnerId = partner._id;
  order.deliveryAssignedAt = new Date();
  order.status = "Shipped";
  order.deliveryStatus = "Ready for Pickup";
  order.shippedAt = order.shippedAt || new Date();
  order.statusHistory.push({
    status: isReassignment ? "Delivery Partner Reassigned" : "Shipped & Ready for Pickup",
    changedBy: `admin:${req.admin.email}`,
  });
  await order.save();

  if (previousStatus !== "Shipped" && order.email) {
    sendOrderStatusMail({ to: order.email, order, previousStatus }).catch((error) => {
      console.error("Order shipped mail failed for " + order.orderCode + ":", error.message);
    });
    addCustomerNotification({
      userId: order.userId,
      title: "Order Shipped",
      message: "Your order " + order.orderCode + " was assigned for delivery and is ready for pickup.",
      type: "delivery",
      link: "/account/orders",
    }).catch((error) => {
      console.error("Shipped notification failed for " + order.orderCode + ":", error.message);
    });
  }

  res.json({
    success: true,
    data: {
      ...order.toObject(),
      deliveryPartnerId: { _id: partner._id, name: partner.name, email: partner.email, role: partner.role },
    },
  });
});
export const requestDeliveryOtp = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).select("+deliveryOtpHash +deliveryOtpExpiresAt +deliveryOtpAttempts");
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  assertAssignedDeliveryPartner(order, req.admin);
  if (order.status !== "Shipped" || !["Picked Up", "Undelivered"].includes(order.deliveryStatus)) {
    throw badRequest("Pick up the assigned package before starting delivery.");
  }
  if (!order.email) throw badRequest("Customer email is unavailable.");
  if (order.deliveryOtpSentAt && Date.now() - new Date(order.deliveryOtpSentAt).getTime() < 60 * 1000) {
    throw badRequest("Please wait one minute before sending another delivery OTP.");
  }

  const previousDeliveryStatus = order.deliveryStatus;
  const previousDeliveryAttemptAt = order.lastDeliveryAttemptAt;
  const otp = String(crypto.randomInt(100000, 1000000));
  order.deliveryOtpHash = hashPassword(otp);
  order.deliveryOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  order.deliveryOtpAttempts = 0;
  order.deliveryOtpSentAt = new Date();
  order.deliveryStatus = "Out for Delivery";
  order.lastDeliveryAttemptAt = new Date();
  order.statusHistory.push({ status: "Out for Delivery", changedBy: `delivery:${req.admin.email}` });
  await order.save();
  try {
    await sendDeliveryOtpMail({ to: order.email, name: order.customer, otp, orderCode: order.orderCode });
  } catch (error) {
    order.deliveryOtpHash = "";
    order.deliveryOtpExpiresAt = null;
    order.deliveryOtpAttempts = 0;
    order.deliveryOtpSentAt = null;
    order.deliveryStatus = previousDeliveryStatus;
    order.lastDeliveryAttemptAt = previousDeliveryAttemptAt;
    order.statusHistory.pop();
    await order.save();
    throw error;
  }
  res.json({ success: true, message: "Delivery OTP sent to the customer email. Verify it at handover." });
});

export const verifyDeliveryOtp = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).select("+deliveryOtpHash +deliveryOtpExpiresAt +deliveryOtpAttempts");
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  assertAssignedDeliveryPartner(order, req.admin);
  if (order.status !== "Shipped") throw badRequest("Only a picked-up order can be delivered.");
  if (order.deliveryStatus !== "Out for Delivery") throw badRequest("Start Deliver Today and send an OTP before verification.");
  if (!order.deliveryOtpHash || !order.deliveryOtpExpiresAt || order.deliveryOtpExpiresAt < new Date()) {
    throw badRequest("Delivery OTP is missing or expired. Send a new OTP.");
  }
  if (order.deliveryOtpAttempts >= 5 || !verifyPassword(String(req.body.otp || ""), order.deliveryOtpHash)) {
    order.deliveryOtpAttempts += 1;
    await order.save();
    throw badRequest("Invalid delivery OTP.");
  }

  const previousStatus = order.status;
  order.status = "Delivered";
  order.deliveryStatus = "Delivered";
  order.deliveredAt = new Date();
  order.deliveryOtpVerifiedAt = new Date();
  order.deliveryOtpHash = "";
  order.deliveryOtpExpiresAt = null;
  order.deliveryOtpAttempts = 0;
  order.statusHistory.push({ status: "Delivered", changedBy: `delivery:${req.admin.email}` });
  await order.save();
  sendOrderStatusMail({ to: order.email, order, previousStatus }).catch(() => undefined);
  const invoiceResult = await sendInvoiceAndRecord(order, `automatic:delivery:${req.admin.email}`);
  if (!invoiceResult.sent) {
    console.error(`Automatic invoice mail failed for ${order.orderCode}:`, invoiceResult.error?.message);
  }
  res.json({
    success: true,
    data: deliveryPartnerView(order.toObject()),
    invoiceSent: invoiceResult.sent,
  });
});

export const updateDeliveryStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  assertAssignedDeliveryPartner(order, req.admin);

  const deliveryStatus = cleanText(req.body.deliveryStatus, 40);
  if (!deliveryStatuses.has(deliveryStatus)) throw badRequest("Invalid delivery status.");

  if (deliveryStatus === "Picked Up") {
    if (!["Confirmed", "Shipped"].includes(order.status) || order.deliveryStatus !== "Ready for Pickup") {
      throw badRequest("Only an assigned Ready for Pickup order can be picked up.");
    }
    order.status = "Shipped";
    order.deliveryStatus = "Picked Up";
    order.shippedAt = new Date();
  } else if (deliveryStatus === "Undelivered") {
    if (order.deliveryStatus !== "Out for Delivery") {
      throw badRequest("Only an Out for Delivery order can be marked Undelivered.");
    }
    order.deliveryStatus = "Undelivered";
    order.deliveryAttempts += 1;
    order.deliveryOtpHash = "";
    order.deliveryOtpExpiresAt = null;
    order.deliveryOtpAttempts = 0;
    order.deliveryOtpSentAt = null;
  } else {
    if (!order.returnRequest || !["Approved", "Picked Up"].includes(order.returnRequest.status)) {
      throw badRequest("Admin must approve the return or replacement before pickup.");
    }
    order.deliveryStatus = "Returned";
    order.returnRequest.status = "Picked Up";
  }

  order.lastDeliveryAttemptAt = new Date();
  order.statusHistory.push({ status: deliveryStatus, changedBy: `delivery:${req.admin.email}` });
  await order.save();
  res.json({ success: true, data: deliveryPartnerView(order.toObject()) });
});
export const requestReturnReplacement = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.status !== "Delivered") throw badRequest("Return or replacement is available only after delivery.");
  const deliveredAt = order.deliveredAt || order.updatedAt;
  if (Date.now() - new Date(deliveredAt).getTime() > 7 * 24 * 60 * 60 * 1000) {
    throw badRequest("The 7-day return/replacement window has closed.");
  }
  if (order.returnRequest && !["Rejected", "Completed"].includes(order.returnRequest.status)) {
    throw badRequest("A return or replacement request is already active.");
  }
  const type = req.body.type;
  const reason = cleanText(req.body.reason, 600);
  const pickupAddress = cleanText(req.body.pickupAddress, 1000);
  const media = req.returnMedia || {};
  if (!new Set(["Return", "Replacement"]).has(type) || reason.length < 10) {
    throw badRequest("Choose Return or Replacement and enter a reason of at least 10 characters.");
  }
  if (pickupAddress.length < 10) {
    throw badRequest("Enter the complete pickup address for the return or replacement.");
  }
  if (!media.image || !media.video) {
    throw badRequest("Upload both an issue image and a short issue video.");
  }
  const previousMedia = [order.returnRequest?.image, order.returnRequest?.video];
  order.returnRequest = {
    type,
    reason,
    pickupAddress,
    image: media.image,
    imageName: media.imageName,
    video: media.video,
    videoName: media.videoName,
    status: "Requested",
    requestedAt: new Date(),
  };
  await order.save();
  req.markReturnMediaCommitted?.();
  await deleteGridFsMediaMany(previousMedia);
  addCustomerNotification({
    userId: order.userId,
    title: `${type} request received`,
    message: `Your ${type.toLowerCase()} request for order ${order.orderCode} is waiting for admin review.`,
    type: "order",
    link: "/account/orders",
  }).catch((error) => {
    console.error(`Return request notification failed for ${order.orderCode}:`, error.message);
  });
  res.status(201).json({ success: true, data: order });
});

export const updateReturnRequest = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order?.returnRequest) {
    res.status(404);
    throw new Error("Return or replacement request not found");
  }
  if (!returnStatuses.has(req.body.status)) throw badRequest("Invalid return/replacement status.");
  const previousReturnStatus = order.returnRequest.status;
  order.returnRequest.status = req.body.status;
  order.returnRequest.adminNote = cleanText(req.body.adminNote, 600);
  order.returnRequest.reviewedAt = new Date();
  if (req.body.status === "Completed" && order.returnRequest.type === "Return") {
    order.paymentStatus = "Refunded";
  }
  await order.save();
  if (previousReturnStatus !== order.returnRequest.status) {
    addCustomerNotification({
      userId: order.userId,
      title: `${order.returnRequest.type} ${order.returnRequest.status}`,
      message: `Your ${order.returnRequest.type.toLowerCase()} request for order ${order.orderCode} is now ${order.returnRequest.status}.`,
      type: "order",
      link: "/account/orders",
    }).catch((error) => {
      console.error(`Return status notification failed for ${order.orderCode}:`, error.message);
    });
  }
  res.json({ success: true, data: order });
});

export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.paymentStatus === "Verified" || order.deliveryPartnerId || !["Pending", "Cancelled"].includes(order.status)) {
    const error = new Error("Paid, assigned, or active delivery orders cannot be deleted. Keep them for the audit trail.");
    error.statusCode = 409;
    throw error;
  }
  await order.deleteOne();
  res.json({ success: true, data: order });
});
