import mongoose from "mongoose";

const savedAddressSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxlength: 30, default: "Home" },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true, maxlength: 300 },
    addressLine2: { type: String, required: true, trim: true, maxlength: 300 },
    deliveryArea: { type: String, required: true, trim: true, maxlength: 120 },
    deliveryDistrict: { type: String, required: true, trim: true, maxlength: 120 },
    deliveryState: { type: String, required: true, trim: true, maxlength: 80 },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const giftCouponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true, maxlength: 40 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    amount: { type: Number, min: 0, default: 0 },
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    minimumPurchase: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ["Active", "Used", "Expired"], default: "Active" },
    issuedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const customerNotificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    type: { type: String, enum: ["account", "order", "offer", "product", "delivery"], default: "account" },
    link: { type: String, trim: true, maxlength: 200, default: "/account" },
    image: { type: String, trim: true, maxlength: 500, default: "" },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const savedLocationSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxlength: 120, default: "" },
    area: { type: String, trim: true, maxlength: 120, default: "" },
    city: { type: String, trim: true, maxlength: 120, default: "" },
    district: { type: String, trim: true, maxlength: 120, default: "" },
    state: { type: String, trim: true, maxlength: 80, default: "" },
    pincode: { type: String, trim: true, maxlength: 12, default: "" },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    userCode: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    city: {
      type: String,
      trim: true,
      default: "",
    },
    gender: {
      type: String,
      enum: ["", "Male", "Female"],
      default: "",
    },
    savedLocation: {
      type: savedLocationSchema,
      default: null,
    },
    password: {
      type: String,
      required: true,
    },
    signupMethod: {
      type: String,
      enum: ["email-otp", "google-email-otp"],
      default: "email-otp",
    },
    emailVerifiedAt: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    role: {
      type: String,
      enum: ["customer", "main-admin", "orders-manager", "support-viewer"],
      default: "customer",
    },
    label: {
      type: String,
      default: "Customer",
    },
    permissions: {
      type: [String],
      default: [],
    },
    startPath: {
      type: String,
      default: "/",
    },
    status: {
      type: String,
      enum: ["Active", "New", "Blocked", "Deleted"],
      default: "Active",
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    addresses: {
      type: [savedAddressSchema],
      default: [],
      validate: {
        validator: (addresses) => addresses.length <= 5,
        message: "A customer can save a maximum of 5 addresses.",
      },
    },
    giftCoupons: {
      type: [giftCouponSchema],
      default: [],
    },
    notifications: {
      type: [customerNotificationSchema],
      default: [],
    },
  },
  { timestamps: true }
);

userSchema.index(
  { phone: 1 },
  {
    unique: true,
    partialFilterExpression: { phone: { $type: "string", $gt: "" } },
  }
);

const User = mongoose.model("User", userSchema);

export default User;
