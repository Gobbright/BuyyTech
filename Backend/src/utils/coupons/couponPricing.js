import Coupon from "../../models/marketing/Coupon.js";

const invalidCoupon = (message) => Object.assign(new Error(message), { statusCode: 400 });
const money = (value) => Math.round(Number(value || 0) * 100) / 100;

export const couponStatusFor = (coupon, now = new Date()) => {
  if (coupon.status !== "Active") return "Inactive";
  if (coupon.startsAt && new Date(coupon.startsAt) > now) return "Scheduled";
  if (coupon.expiresAt && new Date(coupon.expiresAt) <= now) return "Expired";
  return "Active";
};

export const couponView = (coupon) => {
  const value = coupon?.toObject ? coupon.toObject() : coupon;
  return { ...value, status: couponStatusFor(value) };
};

export const couponPricingFor = (coupon, subtotalValue) => {
  const subtotal = money(subtotalValue);
  const currentStatus = couponStatusFor(coupon);
  if (currentStatus === "Scheduled") throw invalidCoupon("This coupon is not active yet.");
  if (currentStatus === "Expired") throw invalidCoupon("This coupon has expired.");
  if (currentStatus !== "Active") throw invalidCoupon("This coupon is currently inactive.");
  if (subtotal < Number(coupon.minimumPurchase || 0)) {
    throw invalidCoupon(`Minimum purchase for this coupon is Rs. ${Number(coupon.minimumPurchase).toLocaleString("en-IN")}.`);
  }

  const percentageDiscount = money((subtotal * Number(coupon.discountPercent)) / 100);
  const couponDiscount = coupon.maxDiscount > 0
    ? Math.min(percentageDiscount, Number(coupon.maxDiscount))
    : percentageDiscount;
  const amount = money(Math.max(1, subtotal - couponDiscount));

  return {
    subtotal,
    amount,
    couponCode: coupon.code,
    couponTitle: coupon.title,
    discountPercent: Number(coupon.discountPercent),
    couponDiscount: money(subtotal - amount),
  };
};

export const applyCouponToSubtotal = async (codeValue, subtotalValue) => {
  const subtotal = money(subtotalValue);
  const code = String(codeValue || "").trim().toUpperCase();

  if (!code) {
    return { subtotal, amount: subtotal, couponCode: "", couponTitle: "", discountPercent: 0, couponDiscount: 0 };
  }

  const coupon = await Coupon.findOne({ code });
  if (!coupon) throw invalidCoupon("Coupon code is invalid.");
  return couponPricingFor(coupon, subtotal);
};
