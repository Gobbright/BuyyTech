import mongoose from "mongoose";
import asyncHandler from "../../middleware/asyncHandler.js";
import Coupon from "../../models/marketing/Coupon.js";
import MarketingMessage from "../../models/marketing/MarketingMessage.js";
import User from "../../models/auth/User.js";
import Order from "../../models/orders/Order.js";
import { couponView } from "../../utils/coupons/couponPricing.js";

const badRequest = (message) => Object.assign(new Error(message), { statusCode: 400 });
const clean = (value, maxLength) => String(value || "").trim().slice(0, maxLength);
const cleanCode = (value) => clean(value, 24).toUpperCase().replace(/\s+/g, "");
const safeLink = (value) => {
  const link = clean(value, 200);
  return link.startsWith("/") && !link.startsWith("//") ? link : "/account/notifications";
};

const booleanValue = (value, fallback = false) => {
  if (value === undefined || value === null || value === "") return fallback;
  return value === true || value === "true" || value === "1" || value === 1;
};
const userIdList = (value) => {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [value];
  }
};
const publicOfferFilter = () => ({
  type: "offer",
  showOnWebsite: true,
  status: "Active",
  image: { $nin: ["", null] },
  $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
});
const publicOfferView = (offer) => ({
  _id: offer._id,
  title: offer.title,
  message: offer.message,
  image: offer.image,
  imageName: offer.imageName,
  link: offer.link,
  expiresAt: offer.expiresAt,
  publishedAt: offer.publishedAt || offer.createdAt,
  createdAt: offer.createdAt,
});

const notificationUpdate = ({ title, message, type, link, image = "" }) => ({
  $push: {
    notifications: {
      $each: [{ title, message, type, link, image, read: false, createdAt: new Date() }],
      $slice: -100,
    },
  },
});

const sendNotification = async ({
  admin,
  audience = "all",
  userIds = [],
  title,
  message,
  type = "offer",
  link,
  image = "",
  imageName = "",
  showOnWebsite = false,
  expiresAt = null,
}) => {
  const normalizedTitle = clean(title, 120);
  const normalizedMessage = clean(message, 500);
  const normalizedType = ["account", "offer", "product"].includes(type) ? type : "offer";
  const normalizedLink = safeLink(link);
  const normalizedImage = clean(image, 500);
  const publishOnWebsite = normalizedType === "offer" && booleanValue(showOnWebsite);
  const offerExpiry = expiresAt ? new Date(expiresAt) : null;
  if (!normalizedTitle || !normalizedMessage) throw badRequest("Notification title and message are required.");
  if (publishOnWebsite && !normalizedImage) throw badRequest("Add an offer image before publishing it on the website.");
  if (offerExpiry && (Number.isNaN(offerExpiry.getTime()) || offerExpiry <= new Date())) {
    throw badRequest("Choose a future offer expiry date.");
  }

  const selectedIds = [...new Set(userIdList(userIds).map(String).filter(Boolean))].slice(0, 100);
  if (audience === "selected" && !selectedIds.length) throw badRequest("Choose at least one customer.");
  const filter = {
    status: { $ne: "Deleted" },
    ...(audience === "selected" ? { _id: { $in: selectedIds } } : {}),
  };
  const result = await User.updateMany(filter, notificationUpdate({
    title: normalizedTitle,
    message: normalizedMessage,
    type: normalizedType,
    link: normalizedLink,
    image: normalizedImage,
  }));

  const history = await MarketingMessage.create({
    title: normalizedTitle,
    message: normalizedMessage,
    type: normalizedType,
    link: normalizedLink,
    image: normalizedImage,
    imageName: clean(imageName, 180),
    showOnWebsite: publishOnWebsite,
    status: "Active",
    expiresAt: offerExpiry,
    publishedAt: publishOnWebsite ? new Date() : null,
    audience: audience === "selected" ? "selected" : "all",
    recipientCount: result.modifiedCount || 0,
    createdBy: admin._id,
    createdByName: admin.name || admin.email || "Admin",
  });

  return history;
};

export const getAdminCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: coupons.map(couponView) });
});

export const getAdminCouponUsage = asyncHandler(async (_req, res) => {
  const orders = await Order.find({
    paymentStatus: "Verified",
    couponCode: { $nin: ["", null] },
  })
    .select("orderCode userId customer email phone couponCode couponTitle discountPercent couponDiscount subtotal amount status createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const data = orders.map((order) => ({
    _id: order._id,
    orderCode: order.orderCode || `ORD-${String(order._id).slice(-6).toUpperCase()}`,
    userId: order.userId,
    customer: order.customer,
    email: order.email,
    phone: order.phone,
    couponCode: order.couponCode,
    couponTitle: order.couponTitle,
    discountPercent: Number(order.discountPercent || 0),
    couponDiscount: Number(order.couponDiscount || 0),
    subtotal: Number(order.subtotal || 0),
    amount: Number(order.amount || 0),
    orderStatus: order.status,
    usedAt: order.createdAt,
  }));

  res.json({
    success: true,
    data,
    summary: {
      uses: data.length,
      customers: new Set(data.map((item) => String(item.userId || item.email || item.phone))).size,
      totalDiscount: data.reduce((total, item) => total + item.couponDiscount, 0),
    },
  });
});

export const createAdminCoupon = asyncHandler(async (req, res) => {
  const code = cleanCode(req.body.code);
  const title = clean(req.body.title, 120);
  const discountPercent = Number(req.body.discountPercent);
  const minimumPurchase = Number(req.body.minimumPurchase || 0);
  const maxDiscount = Number(req.body.maxDiscount || 0);
  const startsAt = req.body.startsAt ? new Date(req.body.startsAt) : new Date();
  const expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null;

  if (!/^[A-Z0-9_-]{4,24}$/.test(code)) throw badRequest("Coupon code must be 4-24 letters, numbers, hyphens, or underscores.");
  if (!title) throw badRequest("Coupon title is required.");
  if (!Number.isFinite(discountPercent) || discountPercent < 1 || discountPercent > 100) {
    throw badRequest("Discount percentage must be between 1 and 100.");
  }
  if (!Number.isFinite(minimumPurchase) || minimumPurchase < 0 || !Number.isFinite(maxDiscount) || maxDiscount < 0) {
    throw badRequest("Coupon amount limits must be valid positive numbers.");
  }
  if (Number.isNaN(startsAt.getTime()) || (expiresAt && Number.isNaN(expiresAt.getTime()))) {
    throw badRequest("Choose valid coupon dates.");
  }
  if (expiresAt && expiresAt <= startsAt) throw badRequest("Expiry must be after the coupon start date.");
  if (await Coupon.exists({ code })) throw badRequest("This coupon code already exists.");

  const coupon = await Coupon.create({
    code,
    title,
    description: clean(req.body.description, 300),
    discountPercent,
    minimumPurchase,
    maxDiscount,
    startsAt,
    expiresAt,
    status: req.body.status === "Inactive" ? "Inactive" : "Active",
    createdBy: req.admin._id,
  });

  if (req.body.notifyCustomers !== false && coupon.status === "Active") {
    await sendNotification({
      admin: req.admin,
      audience: "all",
      title: `New offer: ${coupon.title}`,
      message: `Use code ${coupon.code} to get ${coupon.discountPercent}% off${coupon.minimumPurchase > 0 ? ` on orders above Rs. ${coupon.minimumPurchase}` : ""}.`,
      type: "offer",
      link: "/account/coupons",
    });
  }

  res.status(201).json({ success: true, data: couponView(coupon) });
});

export const updateAdminCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.couponId);
  if (!coupon) {
    res.status(404);
    throw new Error("Coupon not found.");
  }

  if (req.body.status !== undefined) {
    if (!["Active", "Inactive"].includes(req.body.status)) throw badRequest("Coupon status is invalid.");
    coupon.status = req.body.status;
  }
  if (req.body.title !== undefined) coupon.title = clean(req.body.title, 120) || coupon.title;
  if (req.body.description !== undefined) coupon.description = clean(req.body.description, 300);
  if (req.body.discountPercent !== undefined) {
    const value = Number(req.body.discountPercent);
    if (!Number.isFinite(value) || value < 1 || value > 100) throw badRequest("Discount percentage must be between 1 and 100.");
    coupon.discountPercent = value;
  }
  await coupon.save();
  res.json({ success: true, data: couponView(coupon) });
});

export const getMarketingMessages = asyncHandler(async (req, res) => {
  const messages = await MarketingMessage.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json({ success: true, data: messages });
});

export const getPublicOffers = asyncHandler(async (_req, res) => {
  const offers = await MarketingMessage.find(publicOfferFilter())
    .select("title message image imageName link expiresAt publishedAt createdAt")
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ success: true, data: offers.map(publicOfferView) });
});

export const getPublicOfferById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.offerId)) {
    res.status(404);
    throw new Error("Special offer not found.");
  }
  const offer = await MarketingMessage.findOne({ ...publicOfferFilter(), _id: req.params.offerId })
    .select("title message image imageName link expiresAt publishedAt createdAt")
    .lean();
  if (!offer) {
    res.status(404);
    throw new Error("Special offer not found.");
  }
  res.json({ success: true, data: publicOfferView(offer) });
});

export const broadcastMarketingMessage = asyncHandler(async (req, res) => {
  const history = await sendNotification({
    admin: req.admin,
    audience: req.body.audience,
    userIds: req.body.userIds,
    title: req.body.title,
    message: req.body.message,
    type: req.body.type,
    link: req.body.link,
    image: req.marketingImage || "",
    imageName: req.marketingImageName || "",
    showOnWebsite: booleanValue(req.body.showOnWebsite),
    expiresAt: req.body.expiresAt || null,
  });
  req.markMarketingImageCommitted?.();
  res.status(201).json({
    success: true,
    message: `Notification sent to ${history.recipientCount} customer(s).`,
    data: history,
  });
});
