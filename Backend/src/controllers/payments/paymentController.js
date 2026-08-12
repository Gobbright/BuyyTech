import asyncHandler from "../../middleware/asyncHandler.js";
import crypto from "crypto";
import Razorpay from "razorpay";
import Order from "../../models/orders/Order.js";
import PaymentSetting from "../../models/payments/PaymentSetting.js";
import PaymentTransaction from "../../models/payments/PaymentTransaction.js";
import { buildValidatedCheckout } from "../orders/orderController.js";
import { reduceProductStockForItems } from "../products/productController.js";
import { sendOrderConfirmationMail, sendOrderNotificationMail } from "../../utils/mail/mailer.js";
import { addCustomerNotification } from "../../utils/notifications/customerNotifications.js";

const createOrderCode = async () =>
  `BT-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`;

const badRequest = (message) => Object.assign(new Error(message), { statusCode: 400 });
const paymentStatusForTransaction = {
  Created: "Pending",
  Processing: "Pending",
  Completed: "Verified",
  Failed: "Failed",
  Refunded: "Refunded",
};
const transactionStatusForPayment = {
  Pending: "Created",
  Verified: "Completed",
  Failed: "Failed",
  Refunded: "Refunded",
};

const getRazorpayConfig = () => {
  const keyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();

  if (!keyId || !keySecret || keyId.includes("your_key") || keySecret.includes("your_razorpay")) {
    const error = new Error("Razorpay keys are not configured in backend/.env.");
    error.statusCode = 503;
    throw error;
  }

  return { keyId, keySecret };
};

const razorpayError = (error, fallbackMessage) => {
  const gatewayStatus = Number(error?.statusCode || error?.response?.status || 0);
  if (gatewayStatus === 401) {
    const wrapped = new Error("Payment service configuration is temporarily unavailable. Please contact support.");
    wrapped.statusCode = 503;
    wrapped.code = "RAZORPAY_AUTHENTICATION_FAILED";
    return wrapped;
  }
  const gatewayMessage =
    error?.error?.description || error?.response?.data?.error?.description || error?.message || fallbackMessage;
  const wrapped = new Error(String(gatewayMessage || fallbackMessage).slice(0, 500));
  wrapped.statusCode = 500;
  return wrapped;
};

const getRazorpayClient = () => {
  const config = getRazorpayConfig();
  return {
    client: new Razorpay({ key_id: config.keyId, key_secret: config.keySecret }),
    keyId: config.keyId,
  };
};

const createRazorpayOrder = async ({ amount, receipt, notes }) => {
  const amountInPaise = Math.round(Number(amount || 0) * 100);
  if (!Number.isSafeInteger(amountInPaise) || amountInPaise < 100) {
    throw badRequest("Razorpay payment amount must be at least 100 paise.");
  }

  const { client, keyId } = getRazorpayClient();
  try {
    const order = await client.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt,
      notes,
    });
    return { ...order, keyId };
  } catch (error) {
    throw razorpayError(error, "Razorpay order creation failed.");
  }
};

const fetchRazorpayPayment = async (paymentId) => {
  const { client } = getRazorpayClient();
  try {
    return await client.payments.fetch(paymentId);
  } catch (error) {
    throw razorpayError(error, "Razorpay payment status check failed.");
  }
};
const verifyRazorpaySignature = ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  const { keySecret } = getRazorpayConfig();
  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const received = Buffer.from(String(razorpaySignature || ""), "hex");
  const expected = Buffer.from(expectedSignature, "hex");
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
};

const getRazorpayWebhookSecret = () => {
  const secret = String(process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  if (!secret || secret.includes("your_razorpay") || secret.includes("your_webhook")) {
    const error = new Error("Razorpay webhook secret is not configured.");
    error.statusCode = 503;
    throw error;
  }
  return secret;
};

const safeHexMatch = (receivedHex, expectedHex) => {
  if (!/^[a-f0-9]+$/i.test(String(receivedHex || ""))) return false;
  const received = Buffer.from(String(receivedHex), "hex");
  const expected = Buffer.from(String(expectedHex), "hex");
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
};

const verifyRazorpayWebhookSignature = (rawBody, signature) => {
  const expected = crypto
    .createHmac("sha256", getRazorpayWebhookSecret())
    .update(rawBody)
    .digest("hex");
  return safeHexMatch(signature, expected);
};

const gatewayPaymentSummary = (payment = {}) => ({
  id: String(payment.id || ""),
  orderId: String(payment.order_id || ""),
  status: String(payment.status || ""),
  captured: payment.captured === true,
  amount: Number(payment.amount || 0),
  currency: String(payment.currency || ""),
  method: String(payment.method || ""),
  createdAt: payment.created_at ? new Date(Number(payment.created_at) * 1000) : null,
});

const validateCapturedPayment = ({ payment, transaction, expectedPaymentId }) => {
  const expectedAmount = Math.round(Number(transaction.amount || 0) * 100);
  if (String(payment.id || "") !== String(expectedPaymentId || "")) {
    throw badRequest("Razorpay payment ID does not match the verified callback.");
  }
  if (String(payment.order_id || "") !== String(transaction.razorpayOrderId || "")) {
    throw badRequest("Razorpay payment belongs to a different gateway order.");
  }
  if (Number(payment.amount || 0) !== expectedAmount) {
    throw badRequest("Razorpay payment amount does not match the checkout total.");
  }
  if (String(payment.currency || "").toUpperCase() !== "INR") {
    throw badRequest("Razorpay payment currency does not match INR checkout.");
  }
  if (payment.status !== "captured" || payment.captured !== true) {
    const error = new Error(
      payment.status === "failed"
        ? "Razorpay reports that this payment failed. The order was not confirmed."
        : "Payment is not captured yet. The order remains unconfirmed; use Verify Paid Status shortly."
    );
    error.statusCode = payment.status === "failed" ? 400 : 409;
    throw error;
  }
};

const finalizeCapturedTransaction = async ({ transaction, payment, source = "website", changedBy = "payment:razorpay" }) => {
  const gateway = gatewayPaymentSummary(payment);
  const existingOrder = await Order.findOne({ razorpayPaymentId: gateway.id });
  if (existingOrder) {
    const linkedTransaction = await PaymentTransaction.findByIdAndUpdate(
      transaction._id,
      {
        paymentId: gateway.id,
        orderId: existingOrder._id,
        orderCode: existingOrder.orderCode,
        status: "Completed",
        method: gateway.method || "Razorpay Checkout",
        rawPayload: {
          ...(transaction.rawPayload && typeof transaction.rawPayload === "object" ? transaction.rawPayload : {}),
          gateway,
          verificationSource: source,
        },
      },
      { new: true }
    );
    return { order: existingOrder, transaction: linkedTransaction, created: false };
  }

  const staleProcessingAt = new Date(Date.now() - 2 * 60 * 1000);
  const claimedTransaction = await PaymentTransaction.findOneAndUpdate(
    {
      _id: transaction._id,
      orderId: null,
      $or: [
        { status: { $in: ["Created", "Failed"] } },
        { status: "Processing", updatedAt: { $lt: staleProcessingAt } },
      ],
    },
    {
      $set: {
        status: "Processing",
        paymentId: gateway.id,
        method: gateway.method || "Razorpay Checkout",
        rawPayload: {
          ...(transaction.rawPayload && typeof transaction.rawPayload === "object" ? transaction.rawPayload : {}),
          gateway,
          verificationSource: source,
        },
      },
    },
    { new: true }
  );

  if (!claimedTransaction) {
    const current = await PaymentTransaction.findById(transaction._id);
    if (current?.orderId) {
      const order = await Order.findById(current.orderId);
      if (order) return { order, transaction: current, created: false };
    }
    const error = new Error("Payment confirmation is already being processed. Use Verify Paid Status shortly.");
    error.statusCode = 409;
    throw error;
  }

  const checkout = claimedTransaction.rawPayload?.checkout;
  if (!checkout?.items?.length || Number(checkout.amount || 0) !== Number(claimedTransaction.amount || 0)) {
    await PaymentTransaction.findByIdAndUpdate(claimedTransaction._id, { status: "Failed" });
    throw badRequest("Stored checkout details are invalid. The paid order requires support review.");
  }

  try {
    await reduceProductStockForItems(checkout.items);
    const order = await Order.create({
      ...checkout,
      orderCode: await createOrderCode(),
      paymentMethod: "Razorpay",
      paymentStatus: "Verified",
      razorpayOrderId: claimedTransaction.razorpayOrderId,
      razorpayPaymentId: gateway.id,
      paidAt: gateway.createdAt || new Date(),
      status: "Confirmed",
      deliveryStatus: "Awaiting Shipment",
      statusHistory: [{ status: "Confirmed", changedBy }],
    });

    const completedTransaction = await PaymentTransaction.findByIdAndUpdate(
      claimedTransaction._id,
      {
        orderId: order._id,
        orderCode: order.orderCode,
        customer: order.customer,
        email: order.email,
        phone: order.phone,
        amount: order.amount,
        currency: "INR",
        status: "Completed",
      },
      { new: true }
    );

    addCustomerNotification({
      userId: order.userId,
      title: "Order confirmed",
      message: `Your order ${order.orderCode} was placed successfully and payment is verified.`,
      type: "order",
      link: "/account/orders",
    }).catch((error) => {
      console.error("Customer notification failed for " + order.orderCode + ":", error.message);
    });

    sendOrderConfirmationMail({ to: order.email, order }).catch((error) => {
      console.error("Order confirmation mail failed for " + order.orderCode + ":", error.message);
    });
    sendOrderNotificationMail({ order }).catch((error) => {
      console.error("New order notification mail failed for " + order.orderCode + ":", error.message);
    });

    return { order, transaction: completedTransaction, created: true };
  } catch (error) {
    await PaymentTransaction.findOneAndUpdate(
      { _id: claimedTransaction._id, orderId: null },
      {
        $set: {
          status: "Created",
          "rawPayload.lastFinalizationError": String(error.message || "Order finalization failed").slice(0, 500),
        },
      }
    );
    throw error;
  }
};
const getSettingDocument = async () => {
  const existingSetting = await PaymentSetting.findOne({ provider: "Razorpay" });
  if (existingSetting) return existingSetting;

  return PaymentSetting.create({
    provider: "Razorpay",
    mode: "Test",
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecretHint: process.env.RAZORPAY_KEY_SECRET ? "Configured in backend/.env" : "",
    isEnabled: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  });
};

export const getPaymentSettings = asyncHandler(async (req, res) => {
  const setting = await getSettingDocument();
  res.json({
    success: true,
    data: {
      ...setting.toObject(),
      keyId: process.env.RAZORPAY_KEY_ID || setting.keyId,
      keySecretConfigured: Boolean(process.env.RAZORPAY_KEY_SECRET || setting.keySecretHint),
      isEnabled: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) || setting.isEnabled,
    },
  });
});

export const updatePaymentSettings = asyncHandler(async (req, res) => {
  const setting = await getSettingDocument();
  const allowedModes = new Set(["Test", "Live"]);
  if (req.body.mode && !allowedModes.has(req.body.mode)) throw new Error("Invalid payment mode.");

  setting.mode = req.body.mode || setting.mode;
  setting.keyId = req.body.keyId?.trim() ?? setting.keyId;
  setting.isEnabled = Boolean(req.body.isEnabled);
  setting.notes = String(req.body.notes ?? setting.notes ?? "").slice(0, 1000);
  if (req.body.keySecretConfigured) setting.keySecretHint = "Configured in backend/.env";
  await setting.save();
  res.json({ success: true, data: setting });
});

export const getPaymentTransactions = asyncHandler(async (req, res) => {
  const [transactions, orders] = await Promise.all([
    PaymentTransaction.find().sort({ createdAt: -1 }).lean(),
    Order.find()
      .select("orderCode userId customer email phone amount paymentStatus paymentMethod status createdAt updatedAt")
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const ordersById = new Map(orders.map((order) => [String(order._id), order]));
  const ordersByCode = new Map(orders.filter((order) => order.orderCode).map((order) => [order.orderCode, order]));
  const linkedOrderIds = new Set();

  const transactionRows = transactions.map((transaction) => {
    const order =
      (transaction.orderId && ordersById.get(String(transaction.orderId))) ||
      (transaction.orderCode && ordersByCode.get(transaction.orderCode)) ||
      null;
    if (order?._id) linkedOrderIds.add(String(order._id));

    return {
      ...transaction,
      orderId: order?._id || transaction.orderId,
      orderCode: order?.orderCode || transaction.orderCode,
      userId: order?.userId || null,
      customer: order?.customer || transaction.customer,
      email: order?.email || transaction.email,
      phone: order?.phone || transaction.phone,
      amount: order?.amount ?? transaction.amount,
      paymentStatus: order?.paymentStatus || paymentStatusForTransaction[transaction.status] || "Pending",
      paymentMethod: order?.paymentMethod || transaction.method || transaction.provider,
      gatewayStatus: transaction.status || "Created",
      orderStatus: order?.status || "",
      source: "gateway",
    };
  });

  const orderRows = orders
    .filter((order) => !linkedOrderIds.has(String(order._id)))
    .map((order) => ({
      _id: `order:${order._id}`,
      orderId: order._id,
      orderCode: order.orderCode,
      userId: order.userId,
      customer: order.customer,
      email: order.email,
      phone: order.phone,
      amount: order.amount,
      currency: "INR",
      provider: order.paymentMethod || "Order",
      mode: "Order",
      paymentId: "",
      razorpayOrderId: "",
      receipt: "",
      status: transactionStatusForPayment[order.paymentStatus] || "Created",
      paymentStatus: order.paymentStatus || "Pending",
      paymentMethod: order.paymentMethod || "Online",
      gatewayStatus: "Not applicable",
      orderStatus: order.status || "Pending",
      source: "order",
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    }));

  const paymentRows = [...transactionRows, ...orderRows].sort(
    (first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0)
  );

  res.json({ success: true, data: paymentRows });
});

export const createRazorpayCheckoutOrder = asyncHandler(async (req, res) => {
  const checkout = await buildValidatedCheckout(req.body.checkout || {}, req.user);
  const receipt = await createOrderCode();
  const razorpayOrder = await createRazorpayOrder({
    amount: checkout.amount,
    receipt,
    notes: {
      receipt,
      userId: String(req.user._id),
      source: String(req.body.source || "website").slice(0, 50),
    },
  });

  await PaymentTransaction.create({
    provider: "Razorpay",
    mode: process.env.RAZORPAY_KEY_ID?.startsWith("rzp_live_") ? "Live" : "Test",
    razorpayOrderId: razorpayOrder.id,
    receipt,
    customer: checkout.customer,
    email: checkout.email,
    phone: checkout.phone,
    amount: checkout.amount,
    currency: "INR",
    status: "Created",
    method: "Razorpay Checkout",
    rawPayload: {
      source: String(req.body.source || "website").slice(0, 50),
      userId: String(req.user._id),
      checkout,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      keyId: razorpayOrder.keyId,
      mode: razorpayOrder.keyId.startsWith("rzp_live_") ? "Live" : "Test",
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt,
      customer: checkout.customer,
      email: checkout.email,
      phone: checkout.phone,
    },
  });
});

export const validateCheckoutCoupon = asyncHandler(async (req, res) => {
  const couponCode = String(req.body.couponCode || "").trim();
  if (!couponCode) throw badRequest("Enter a coupon code.");

  const checkout = await buildValidatedCheckout(
    { ...(req.body.checkout || {}), couponCode },
    req.user
  );
  res.json({
    success: true,
    message: `${checkout.discountPercent}% coupon applied successfully.`,
    data: {
      subtotal: checkout.subtotal,
      amount: checkout.amount,
      couponCode: checkout.couponCode,
      couponTitle: checkout.couponTitle,
      discountPercent: checkout.discountPercent,
      couponDiscount: checkout.couponDiscount,
    },
  });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const returnedOrderId = String(req.body.razorpay_order_id || "").trim();
  const razorpayPaymentId = String(req.body.razorpay_payment_id || "").trim();
  const razorpaySignature = String(req.body.razorpay_signature || "").trim();

  if (!returnedOrderId || !razorpayPaymentId || !razorpaySignature) {
    throw badRequest("Razorpay payment verification details are missing.");
  }

  const pendingTransaction = await PaymentTransaction.findOne({ razorpayOrderId: returnedOrderId });
  if (!pendingTransaction) {
    throw badRequest("Razorpay checkout session was not found. Please retry payment from checkout.");
  }
  if (String(pendingTransaction.rawPayload?.userId || "") !== String(req.user._id)) {
    res.status(403);
    throw new Error("This payment does not belong to your account.");
  }

  if (
    !verifyRazorpaySignature({
      razorpayOrderId: pendingTransaction.razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    })
  ) {
    await PaymentTransaction.findByIdAndUpdate(pendingTransaction._id, {
      $set: {
        status: "Failed",
        paymentId: razorpayPaymentId,
        "rawPayload.verificationFailure": "signature_mismatch",
      },
    });
    res.status(400);
    throw new Error("Razorpay payment signature verification failed. The order was not confirmed.");
  }

  const paymentOwner = await PaymentTransaction.findOne({ paymentId: razorpayPaymentId });
  if (paymentOwner && String(paymentOwner._id) !== String(pendingTransaction._id)) {
    throw badRequest("This Razorpay payment ID has already been used for another checkout.");
  }
  if (pendingTransaction.orderId) {
    const existingOrder = await Order.findById(pendingTransaction.orderId);
    if (existingOrder) {
      res.json({ success: true, data: { order: existingOrder, transaction: pendingTransaction } });
      return;
    }
  }

  let gatewayPayment;
  try {
    gatewayPayment = await fetchRazorpayPayment(razorpayPaymentId);
    validateCapturedPayment({
      payment: gatewayPayment,
      transaction: pendingTransaction,
      expectedPaymentId: razorpayPaymentId,
    });
  } catch (error) {
    const update = {
      "rawPayload.lastGatewayCheck": gatewayPayment
        ? gatewayPaymentSummary(gatewayPayment)
        : { id: razorpayPaymentId, status: "unavailable" },
    };
    if (gatewayPayment?.status === "failed") update.status = "Failed";
    await PaymentTransaction.findByIdAndUpdate(pendingTransaction._id, { $set: update });
    throw error;
  }

  const result = await finalizeCapturedTransaction({
    transaction: pendingTransaction,
    payment: gatewayPayment,
    source: String(req.body.source || "website").slice(0, 50),
  });

  res.status(result.created ? 201 : 200).json({
    success: true,
    data: { order: result.order, transaction: result.transaction },
  });
});

export const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || "");
  const signature = String(req.get("x-razorpay-signature") || "").trim();
  if (!signature || !verifyRazorpayWebhookSignature(rawBody, signature)) {
    res.status(401);
    throw new Error("Invalid Razorpay webhook signature.");
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw badRequest("Razorpay webhook body is invalid JSON.");
  }

  const eventName = String(event.event || "");
  const payloadPayment = event.payload?.payment?.entity || {};
  const razorpayOrderId = String(payloadPayment.order_id || event.payload?.order?.entity?.id || "");
  const razorpayPaymentId = String(payloadPayment.id || "");

  if (eventName === "payment.failed") {
    if (razorpayOrderId) {
      await PaymentTransaction.findOneAndUpdate(
        { razorpayOrderId, orderId: null },
        {
          $set: {
            status: "Failed",
            paymentId: razorpayPaymentId,
            "rawPayload.lastGatewayCheck": gatewayPaymentSummary(payloadPayment),
          },
        }
      );
    }
    res.json({ success: true, received: true });
    return;
  }

  if (!["payment.captured", "order.paid"].includes(eventName)) {
    res.json({ success: true, received: true, ignored: true });
    return;
  }

  const transaction = await PaymentTransaction.findOne({ razorpayOrderId });
  if (!transaction || !razorpayPaymentId) {
    res.json({ success: true, received: true, ignored: true });
    return;
  }

  const gatewayPayment = await fetchRazorpayPayment(razorpayPaymentId);
  validateCapturedPayment({
    payment: gatewayPayment,
    transaction,
    expectedPaymentId: razorpayPaymentId,
  });
  const result = await finalizeCapturedTransaction({
    transaction,
    payment: gatewayPayment,
    source: "razorpay-webhook",
    changedBy: "payment:razorpay-webhook",
  });

  res.json({
    success: true,
    received: true,
    orderId: result.order?._id,
    orderCode: result.order?.orderCode,
  });
});
