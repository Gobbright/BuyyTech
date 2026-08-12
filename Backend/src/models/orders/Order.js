import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productCode: { type: String, trim: true, required: true },
    slug: { type: String, trim: true, required: true },
    name: { type: String, trim: true, required: true },
    category: { type: String, trim: true, required: true },
    subcategory: { type: String, trim: true, default: "" },
    image: { type: String, trim: true, default: "" },
    price: { type: Number, min: 0, required: true },
    quantity: { type: Number, min: 1, max: 10, required: true },
    size: { type: String, trim: true, maxlength: 30, default: "M" },
    color: { type: String, trim: true, maxlength: 40, default: "Default" },
    lineTotal: { type: Number, min: 0, required: true },
  },
  { _id: false }
);
const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true, trim: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: String, default: "system", trim: true },
  },
  { _id: false }
);

const returnRequestSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["Return", "Replacement"], required: true },
    reason: { type: String, required: true, trim: true, maxlength: 600 },
    pickupAddress: { type: String, trim: true, maxlength: 1000, default: "" },
    image: { type: String, trim: true, default: "" },
    imageName: { type: String, trim: true, maxlength: 180, default: "" },
    video: { type: String, trim: true, default: "" },
    videoName: { type: String, trim: true, maxlength: 180, default: "" },
    status: {
      type: String,
      enum: ["Requested", "Approved", "Rejected", "Picked Up", "Completed"],
      default: "Requested",
    },
    adminNote: { type: String, trim: true, maxlength: 600, default: "" },
    requestedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date, default: null },
  },
  { _id: false }
);
const orderSchema = new mongoose.Schema(
  {
    orderCode: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    customer: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    product: {
      type: String,
      required: true,
      trim: true,
    },
    items: {
      type: [orderItemSchema],
      default: [],
      validate: {
        validator: (items) => items.length >= 1 && items.length <= 25,
        message: "An order must contain between 1 and 25 products.",
      },
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    subtotal: { type: Number, min: 0, default: 0 },
    couponCode: { type: String, trim: true, uppercase: true, maxlength: 24, default: "" },
    couponTitle: { type: String, trim: true, maxlength: 120, default: "" },
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    couponDiscount: { type: Number, min: 0, default: 0 },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Verified", "Failed", "Refunded"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      trim: true,
      default: "Online",
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    paidAt: { type: Date, default: null },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    time: {
      type: String,
      trim: true,
      default: "",
    },
    address: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    addressLine1: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    addressLine2: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    pincode: {
      type: String,
      trim: true,
      maxlength: 6,
      default: "",
      validate: {
        validator: (value) => !value || /^[1-9]\d{5}$/.test(value),
        message: "Pincode must be a valid 6-digit Indian pincode.",
      },
    },
    deliveryArea: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    deliveryDistrict: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    deliveryState: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    deliveryDays: {
      type: Number,
      min: 1,
      max: 30,
      default: 10,
    },
    estimatedDeliveryAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    deliveryOtpHash: {
      type: String,
      default: "",
      select: false,
    },
    deliveryOtpExpiresAt: { type: Date, default: null, select: false },
    deliveryOtpAttempts: { type: Number, default: 0, select: false },
    deliveryOtpSentAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    cancelledBy: {
      type: String,
      enum: ["", "customer", "admin"],
      default: "",
    },
    cancellationReason: { type: String, trim: true, maxlength: 300, default: "" },
    shippedAt: { type: Date, default: null },
    deliveryAssignedAt: { type: Date, default: null },
    deliveryStatus: {
      type: String,
      enum: [
        "Awaiting Confirmation",
        "Awaiting Shipment",
        "Awaiting Partner Assignment",
        "Ready for Delivery",
        "Ready for Pickup",
        "Picked Up",
        "Out for Delivery",
        "Delivered",
        "Undelivered",
        "Returned",
        "Cancelled",
      ],
      default: "Awaiting Confirmation",
      index: true,
    },
    deliveryPartnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
    deliveryAttempts: { type: Number, min: 0, default: 0 },
    lastDeliveryAttemptAt: { type: Date, default: null },
    deliveryOtpVerifiedAt: { type: Date, default: null },
    invoiceSentAt: { type: Date, default: null },
    invoiceSentBy: { type: String, trim: true, maxlength: 180, default: "" },
    invoiceSendCount: { type: Number, min: 0, default: 0 },
    invoiceLastError: { type: String, trim: true, maxlength: 300, default: "" },
    returnRequest: {
      type: returnRequestSchema,
      default: null,
    },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
