import crypto from "crypto";
import { demoAdminUsers } from "../../data/auth/demoAdminUsers.js";
import asyncHandler from "../../middleware/asyncHandler.js";
import AdminUser from "../../models/auth/AdminUser.js";
import AuthOtp from "../../models/auth/AuthOtp.js";
import User from "../../models/auth/User.js";
import Coupon from "../../models/marketing/Coupon.js";
import { couponView } from "../../utils/coupons/couponPricing.js";
import { hashPassword, verifyPassword } from "../../utils/auth/password.js";
import { createToken, verifyToken } from "../../utils/auth/token.js";
import { sendOtpMail, sendWelcomeMail } from "../../utils/mail/mailer.js";

const adminRoleMap = {
  main_admin: {
    role: "main-admin",
    label: "All access",
    permissions: ["dashboard", "orders", "delivery", "payments", "billing", "category", "products", "product-add", "reviews", "users", "video-calls", "enquiries", "media-backup", "marketing"],
    startPath: "/admin/dashboard",
  },
  orders_manager: {
    role: "orders-manager",
    label: "Orders, payments, billing, category, product list, product add, reviews",
    permissions: ["orders", "delivery", "payments", "billing", "category", "products", "product-add", "reviews"],
    startPath: "/admin/orders",
  },
  support_viewer: {
    role: "support-viewer",
    label: "Users, video calls, enquiries view",
    permissions: ["users", "video-calls", "enquiries"],
    startPath: "/admin/users",
  },
  delivery_partner: {
    role: "delivery-partner",
    label: "Delivery operations",
    permissions: ["delivery"],
    startPath: "/admin/delivery/dashboard",
  },
};

const isPasswordValid = (password, storedPassword) => verifyPassword(password || "", storedPassword || "");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[6-9]\d{9}$/;
const otpExpiryMinutes = 10;

const normalizeEmail = (email = "") => String(email || "").trim().toLowerCase();

const normalizePhone = (phone = "") => {
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 14 && digits.startsWith("0091")) return digits.slice(4);
  return digits;
};

const isEmailValid = (email) => emailPattern.test(normalizeEmail(email));

const isPhoneValid = (phone) => phonePattern.test(normalizePhone(phone));

const passwordValidationMessage = (password) => {
  if (typeof password !== "string" || password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password must be 128 characters or fewer.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Password must include at least one letter and one number.";
  return "";
};

const phoneLookupRegex = (phone) => {
  const normalizedPhone = normalizePhone(phone);
  return new RegExp(`^(?:\\+?91\\D*|0091\\D*)?${normalizedPhone.split("").join("\\D*")}$`);
};

const findDuplicateAccount = async ({ email, phone, excludeId } = {}) => {
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const identities = [];
  if (normalizedEmail) identities.push({ email: normalizedEmail });
  if (normalizedPhone) identities.push({ phone: phoneLookupRegex(normalizedPhone) });
  if (!identities.length) return null;

  const query = { $or: identities };
  if (excludeId) query._id = { $ne: excludeId };
  return User.findOne(query).select("email phone");
};

const rejectDuplicateAccount = (res, duplicate, email, phone) => {
  if (!duplicate) return;
  res.status(409);
  if (normalizeEmail(duplicate.email) === normalizeEmail(email)) {
    throw Object.assign(
      new Error("Email already registered. Please login or use Forgot password."),
      { publicCode: "EMAIL_ALREADY_REGISTERED" }
    );
  }
  if (normalizePhone(duplicate.phone) === normalizePhone(phone)) {
    throw Object.assign(
      new Error("Phone number already registered. Please login or use Forgot password."),
      { publicCode: "PHONE_ALREADY_REGISTERED" }
    );
  }
  throw Object.assign(
    new Error("An account already exists with these details."),
    { publicCode: "ACCOUNT_ALREADY_REGISTERED" }
  );
};

const passwordFingerprint = (passwordHash = "") =>
  crypto.createHash("sha256").update(passwordHash).digest("hex");

const createOtp = () => String(crypto.randomInt(100000, 1000000));

const getConfiguredDeliveryPartner = () => {
  const demoDeliveryPartner = demoAdminUsers.find((user) => user.role === "delivery_partner");
  const useDemoPassword = process.env.NODE_ENV !== "production";

  return {
    email: normalizeEmail(process.env.DELIVERY_PARTNER_EMAIL || demoDeliveryPartner?.email || "delivery@buyytech.com"),
    password: process.env.DELIVERY_PARTNER_PASSWORD || (useDemoPassword ? demoDeliveryPartner?.password : ""),
    name: process.env.DELIVERY_PARTNER_NAME?.trim() || demoDeliveryPartner?.name || "Delivery Partner",
  };
};

const ensureDeliveryPartnerAccount = async () => {
  const configuredPartner = getConfiguredDeliveryPartner();
  if (!configuredPartner.email) return null;

  const adminUser = await AdminUser.findOne({ email: configuredPartner.email });

  if (adminUser) {
    adminUser.name = configuredPartner.name;
    adminUser.role = "delivery_partner";
    adminUser.access = ["delivery"];
    adminUser.jwtAuth = true;
    adminUser.status = 1;

    if (configuredPartner.password && !isPasswordValid(configuredPartner.password, adminUser.password)) {
      adminUser.password = hashPassword(configuredPartner.password);
    }

    if (adminUser.isModified()) await adminUser.save();
    return adminUser;
  }

  if (!configuredPartner.password) return null;

  return AdminUser.create({
    email: configuredPartner.email,
    password: hashPassword(configuredPartner.password),
    name: configuredPartner.name,
    role: "delivery_partner",
    access: ["delivery"],
    jwtAuth: true,
    status: 1,
  });
};

const getOtpRecord = ({ email, phone = "", purpose }) => {
  const query = email ? { email, purpose } : { phone, purpose };
  return AuthOtp.findOne(query).sort({ createdAt: -1 });
};

const saveOtp = async ({ email, phone = "", purpose, otp, payload = {} }) => {
  const existingRecord = await getOtpRecord({ email, phone, purpose });
  const nextSendCount = existingRecord && existingRecord.expiresAt > new Date()
    ? existingRecord.sendCount + 1
    : 1;

  if (existingRecord) {
    existingRecord.email = email;
    existingRecord.phone = phone;
    existingRecord.otpHash = hashPassword(otp);
    existingRecord.payload = payload;
    existingRecord.attempts = 0;
    existingRecord.sendCount = nextSendCount;
    existingRecord.expiresAt = new Date(Date.now() + otpExpiryMinutes * 60 * 1000);
    return existingRecord.save();
  }

  return AuthOtp.create({
    email,
    phone,
    purpose,
    otpHash: hashPassword(otp),
    payload,
    sendCount: nextSendCount,
    expiresAt: new Date(Date.now() + otpExpiryMinutes * 60 * 1000),
  });
};

const getValidOtpRecord = async ({ email, phone = "", purpose, otp }) => {
  const record = await getOtpRecord({ email, phone, purpose });

  if (!record || record.expiresAt < new Date()) {
    return null;
  }

  if (record.attempts >= 5 || !verifyPassword(otp || "", record.otpHash)) {
    if (record) {
      record.attempts += 1;
      await record.save();
    }
    return null;
  }

  return record;
};

const createUserCode = async () => {
  const users = await User.find({ userCode: /^USR-/ }).select("userCode");
  const maxNumber = users.reduce((max, user) => {
    const value = Number(user.userCode?.replace(/\D/g, "") || 0);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);
  return `USR-${String(maxNumber + 1).padStart(3, "0")}`;
};

const adminPayload = (adminUser) => {
  const mappedRole = adminRoleMap[adminUser.role] || adminRoleMap.support_viewer;

  return {
    id: adminUser._id,
    email: adminUser.email,
    name: adminUser.name,
    phone: "",
    role: mappedRole.role,
    label: mappedRole.label,
    permissions: mappedRole.permissions,
    startPath: mappedRole.startPath,
  };
};

const authPayload = (user) => ({
  id: user._id,
  userCode: user.userCode,
  email: user.email,
  name: user.name,
  phone: user.phone,
  city: user.city,
  emailVerified: Boolean(user.emailVerifiedAt),
  emailVerifiedAt: user.emailVerifiedAt || null,
  gender: user.gender || "",
  savedLocation: user.savedLocation || null,
  role: user.role,
  label: user.label,
  permissions: user.permissions,
  startPath: user.startPath,
});

const ensureSavedAddressArray = (user) => {
  if (!Array.isArray(user.addresses)) user.addresses = [];
  return user.addresses;
};

const savedAddresses = (user) =>
  ensureSavedAddressArray(user).map((address) => address.toObject ? address.toObject() : address);

const ensureGiftCouponArray = (user) => {
  if (!Array.isArray(user.giftCoupons)) user.giftCoupons = [];
  return user.giftCoupons;
};

const ensureNotificationArray = (user) => {
  if (!Array.isArray(user.notifications)) user.notifications = [];
  return user.notifications;
};

const serializeDocument = (document) => document?.toObject ? document.toObject() : document;

const sendAuthResponse = (res, user) => {
  const payload = authPayload(user);
  res.json({
    success: true,
    token: createToken(payload),
    user: { ...payload, addresses: savedAddresses(user) },
  });
};

const cleanAddressText = (value, maxLength) => String(value || "").trim().slice(0, maxLength);

const invalidAddress = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const normalizeSavedAddress = (body = {}) => {
  const address = {
    label: cleanAddressText(body.label, 30) || "Home",
    name: cleanAddressText(body.name || body.customer, 120),
    phone: String(body.phone || "").replace(/\D/g, "").slice(-10),
    pincode: String(body.pincode || "").replace(/\D/g, "").slice(0, 6),
    addressLine1: cleanAddressText(body.addressLine1, 300),
    addressLine2: cleanAddressText(body.addressLine2, 300),
    deliveryArea: cleanAddressText(body.deliveryArea, 120),
    deliveryDistrict: cleanAddressText(body.deliveryDistrict, 120),
    deliveryState: cleanAddressText(body.deliveryState, 80),
    isDefault: Boolean(body.isDefault),
  };

  if (address.name.length < 2) throw invalidAddress("Enter the delivery name.");
  if (!/^[6-9]\d{9}$/.test(address.phone)) throw invalidAddress("Enter a valid 10-digit Indian mobile number.");
  if (!/^[1-9]\d{5}$/.test(address.pincode)) throw invalidAddress("Enter a valid 6-digit Indian pincode.");
  if (!address.addressLine1 || !address.addressLine2) throw invalidAddress("Address Line 1 and Address Line 2 are required.");
  if (!address.deliveryArea || !address.deliveryDistrict || !address.deliveryState) {
    throw invalidAddress("Area, district and state are required.");
  }

  return address;
};

const normalizeSavedLocation = (value = {}) => ({
  label: cleanAddressText(value.label, 120),
  area: cleanAddressText(value.area, 120),
  city: cleanAddressText(value.city, 120),
  district: cleanAddressText(value.district, 120),
  state: cleanAddressText(value.state, 80),
  pincode: cleanAddressText(value.pincode, 12),
  latitude: Number.isFinite(Number(value.latitude)) ? Number(value.latitude) : null,
  longitude: Number.isFinite(Number(value.longitude)) ? Number(value.longitude) : null,
});

const sendAdminAuthResponse = (res, adminUser) => {
  const payload = adminPayload(adminUser);
  res.json({
    success: true,
    token: createToken(payload),
    user: payload,
  });
};

export const getDemoAdmins = asyncHandler(async (req, res) => {
  if (process.env.NODE_ENV === "production") {
    res.json({ success: true, data: [] });
    return;
  }
  res.json({
    success: true,
    data: demoAdminUsers.map((adminUser) => {
      const mappedRole = adminRoleMap[adminUser.role] || adminRoleMap.support_viewer;

      return {
        email: adminUser.email,
        password: adminUser.password || "",
        name: adminUser.name,
        role: mappedRole.role,
        label: mappedRole.label,
        permissions: mappedRole.permissions,
        startPath: mappedRole.startPath,
      };
    }),
  });
});

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, phone = "", city = "", password } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const cleanName = String(name || "").trim();
  const cleanCity = String(city || "").trim();

  if (!cleanName || !normalizedEmail || !normalizedPhone || !password) {
    res.status(400);
    throw new Error("Name, email, phone number and password are required.");
  }
  if (cleanName.length < 2 || cleanName.length > 80) { res.status(400); throw new Error("Enter a valid full name."); }
  if (!isEmailValid(normalizedEmail)) { res.status(400); throw new Error("Please enter a valid email address."); }
  if (!isPhoneValid(normalizedPhone)) { res.status(400); throw new Error("Enter a valid 10-digit Indian mobile number."); }
  const passwordError = passwordValidationMessage(password);
  if (passwordError) { res.status(400); throw new Error(passwordError); }
  if (cleanCity.length > 80) { res.status(400); throw new Error("City must be 80 characters or fewer."); }

  rejectDuplicateAccount(res, await findDuplicateAccount({ email: normalizedEmail, phone: normalizedPhone }), normalizedEmail, normalizedPhone);

  const user = await User.create({
    userCode: await createUserCode(),
    name: cleanName,
    email: normalizedEmail,
    phone: normalizedPhone,
    city: cleanCity,
    password: hashPassword(password),
  });

  res.status(201);
  sendAuthResponse(res, user);
});

export const requestRegisterOtp = asyncHandler(async (req, res) => {
  const { name, email, phone = "", city = "", password } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const cleanName = String(name || "").trim();
  const cleanCity = String(city || "").trim();

  if (!cleanName || !normalizedEmail || !normalizedPhone || !password) {
    res.status(400);
    throw new Error("Name, email, phone number and password are required.");
  }
  if (cleanName.length < 2 || cleanName.length > 80) {
    res.status(400);
    throw new Error("Enter a valid full name.");
  }
  if (!isEmailValid(normalizedEmail)) {
    res.status(400);
    throw new Error("Please enter a valid email address.");
  }
  if (!isPhoneValid(normalizedPhone)) {
    res.status(400);
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }
  const passwordError = passwordValidationMessage(password);
  if (passwordError) { res.status(400); throw new Error(passwordError); }
  if (cleanCity.length > 80) { res.status(400); throw new Error("City must be 80 characters or fewer."); }

  rejectDuplicateAccount(res, await findDuplicateAccount({ email: normalizedEmail, phone: normalizedPhone }), normalizedEmail, normalizedPhone);

  const otp = createOtp();
  const otpRecord = await saveOtp({
    email: normalizedEmail,
    phone: normalizedPhone,
    purpose: "register",
    otp,
    payload: {
      name: cleanName,
      email: normalizedEmail,
      phone: normalizedPhone,
      city: cleanCity,
      password: hashPassword(password),
    },
  });
  await sendOtpMail({ to: normalizedEmail, name: cleanName, otp, purpose: "register" });

  res.json({
    success: true,
    sendCount: otpRecord.sendCount,
    message: "OTP email sent successfully.",
  });
});

export const verifyRegisterOtp = asyncHandler(async (req, res) => {
  const normalizedEmail = normalizeEmail(req.body.email);
  if (!isEmailValid(normalizedEmail) || !/^\d{6}$/.test(String(req.body.otp || ""))) {
    res.status(400);
    throw new Error("Enter a valid email and 6-digit OTP.");
  }
  const record = await getValidOtpRecord({
    email: normalizedEmail,
    purpose: "register",
    otp: req.body.otp,
  });

  if (!record) {
    res.status(400);
    throw new Error("Invalid or expired OTP");
  }

  const normalizedPhone = normalizePhone(record.payload.phone);
  const existingUser = await findDuplicateAccount({ email: normalizedEmail, phone: normalizedPhone });

  if (existingUser) {
    await AuthOtp.deleteMany({ email: normalizedEmail, purpose: "register" });
    rejectDuplicateAccount(res, existingUser, normalizedEmail, normalizedPhone);
  }

  const user = await User.create({
    userCode: await createUserCode(),
    name: record.payload.name,
    email: normalizedEmail,
    phone: normalizedPhone,
    city: record.payload.city || "",
    password: record.payload.password,
    signupMethod: "email-otp",
    emailVerifiedAt: new Date(),
  });

  await AuthOtp.deleteMany({ email: normalizedEmail, purpose: "register" });
  sendWelcomeMail({ to: normalizedEmail, name: user.name }).catch((error) => {
    console.error("Welcome mail failed:", error.message);
  });

  res.status(201);
  sendAuthResponse(res, user);
});

export const requestGoogleOnboardingOtp = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!isEmailValid(email)) {
    res.status(400);
    throw new Error("Please enter a valid Google email address.");
  }

  if (await User.exists({ email })) {
    res.status(409);
    throw Object.assign(
      new Error("Email already registered. Please login with your password."),
      { publicCode: "EMAIL_ALREADY_REGISTERED" }
    );
  }

  const otp = createOtp();
  const otpRecord = await saveOtp({
    email,
    purpose: "google-onboarding",
    otp,
    payload: { email },
  });
  await sendOtpMail({ to: email, name: "Customer", otp, purpose: "register" });

  res.json({
    success: true,
    sendCount: otpRecord.sendCount,
    message: "Verification OTP sent to your Google email.",
  });
});

export const verifyGoogleOnboardingOtp = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const record = await getValidOtpRecord({
    email,
    purpose: "google-onboarding",
    otp: req.body.otp,
  });

  if (!record) {
    res.status(400);
    throw new Error("Invalid or expired OTP.");
  }

  await AuthOtp.deleteMany({ email, purpose: "google-onboarding" });
  res.json({
    success: true,
    signupToken: createToken({ email, purpose: "google-onboarding" }, { expiresIn: "15m" }),
    message: "Email verified. Complete your profile to create the account.",
  });
});

export const completeGoogleOnboarding = asyncHandler(async (req, res) => {
  const verification = verifyToken(String(req.body.signupToken || ""));
  const email = normalizeEmail(verification?.email);
  const name = String(req.body.name || "").trim();
  const phone = normalizePhone(req.body.phone);
  const city = String(req.body.city || "").trim();
  const password = String(req.body.password || "");

  if (verification?.purpose !== "google-onboarding" || !isEmailValid(email)) {
    res.status(401);
    throw new Error("Email verification expired. Please request a new OTP.");
  }
  if (name.length < 2 || name.length > 80) {
    res.status(400);
    throw new Error("Enter a valid full name.");
  }
  const passwordError = passwordValidationMessage(password);
  if (passwordError) { res.status(400); throw new Error(passwordError); }
  if (!isPhoneValid(phone)) {
    res.status(400);
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }
  if (city.length > 80) {
    res.status(400);
    throw new Error("City must be 80 characters or fewer.");
  }
  rejectDuplicateAccount(res, await findDuplicateAccount({ email, phone }), email, phone);

  const user = await User.create({
    userCode: await createUserCode(),
    name,
    email,
    phone,
    city,
    password: hashPassword(password),
    signupMethod: "google-email-otp",
    emailVerifiedAt: new Date(),
  });

  sendWelcomeMail({ to: email, name }).catch((error) => {
    console.error("Welcome mail failed:", error.message);
  });
  res.status(201);
  sendAuthResponse(res, user);
});
export const requestLoginOtp = asyncHandler(async (req, res) => {
  const normalizedEmail = normalizeEmail(req.body.email);
  const password = String(req.body.password || "");

  if (!isEmailValid(normalizedEmail)) {
    res.status(400);
    throw Object.assign(
      new Error("Please enter a valid email address."),
      { publicCode: "INVALID_EMAIL" }
    );
  }
  if (!password) {
    res.status(400);
    throw Object.assign(
      new Error("Please enter your password."),
      { publicCode: "PASSWORD_REQUIRED" }
    );
  }

  const user = await User.findOne({ email: normalizedEmail });

  if (!user || user.status === "Deleted") {
    res.status(404);
    throw Object.assign(
      new Error("Account not found. Create a new account."),
      { publicCode: "ACCOUNT_NOT_FOUND" }
    );
  }
  if (user.status === "Blocked") {
    res.status(403);
    throw Object.assign(
      new Error("This account is blocked. Please contact support."),
      { publicCode: "ACCOUNT_BLOCKED" }
    );
  }
  if (!isPasswordValid(password, user.password)) {
    res.status(401);
    throw Object.assign(
      new Error("Incorrect password. Please try again."),
      { publicCode: "INCORRECT_PASSWORD" }
    );
  }

  const otp = createOtp();
  const otpRecord = await saveOtp({
    email: normalizedEmail,
    phone: user.phone,
    purpose: "login",
    otp,
    payload: {
      userId: user._id.toString(),
      passwordFingerprint: passwordFingerprint(user.password),
    },
  });

  await sendOtpMail({ to: normalizedEmail, name: user.name, otp, purpose: "login" });

  res.json({
    success: true,
    email: normalizedEmail,
    sendCount: otpRecord.sendCount,
    message: "Login OTP sent to your email.",
  });
});

export const verifyLoginOtp = asyncHandler(async (req, res) => {
  const normalizedEmail = normalizeEmail(req.body.email);
  const otp = String(req.body.otp || "");

  if (!isEmailValid(normalizedEmail) || !/^\d{6}$/.test(otp)) {
    res.status(400);
    throw new Error("Enter a valid email and 6-digit OTP.");
  }

  const record = await getValidOtpRecord({
    email: normalizedEmail,
    purpose: "login",
    otp,
  });

  if (!record) {
    res.status(400);
    throw new Error("Invalid or expired OTP.");
  }

  const user = await User.findById(record.payload?.userId);
  if (!user || user.email !== normalizedEmail || user.status === "Deleted") {
    await AuthOtp.deleteMany({ email: normalizedEmail, purpose: "login" });
    res.status(404);
    throw new Error("Account not found.");
  }
  if (user.status === "Blocked") {
    await AuthOtp.deleteMany({ email: normalizedEmail, purpose: "login" });
    res.status(403);
    throw new Error("This account is blocked. Please contact support.");
  }
  if (record.payload?.passwordFingerprint !== passwordFingerprint(user.password)) {
    await AuthOtp.deleteMany({ email: normalizedEmail, purpose: "login" });
    res.status(401);
    throw new Error("Your password changed after this OTP was sent. Please sign in again.");
  }

  user.emailVerifiedAt = user.emailVerifiedAt || new Date();
  user.lastLoginAt = new Date();
  await user.save();
  await AuthOtp.deleteMany({ email: normalizedEmail, purpose: "login" });

  sendAuthResponse(res, user);
});
export const requestPasswordResetOtp = asyncHandler(async (req, res) => {
  const normalizedEmail = normalizeEmail(req.body.email);

  if (!isEmailValid(normalizedEmail)) {
    res.status(400);
    throw new Error("Please enter a valid email address.");
  }

  const user = await User.findOne({ email: normalizedEmail });

  if (!user || ["Blocked", "Deleted"].includes(user.status)) {
    res.status(404);
    throw new Error("Account not found");
  }

  if (!isEmailValid(user.email)) {
    res.status(400);
    throw new Error("This account does not have a valid email");
  }

  const otp = createOtp();
  const otpRecord = await saveOtp({
    email: user.email,
    phone: user.phone,
    purpose: "password-reset",
    otp,
    payload: { userId: user._id.toString() },
  });
  await sendOtpMail({ to: user.email, name: user.name, otp, purpose: "password-reset" });

  res.json({
    success: true,
    email: user.email,
    sendCount: otpRecord.sendCount,
    message: "Password reset OTP sent to your email",
  });
});

export const verifyPasswordResetOtp = asyncHandler(async (req, res) => {
  const normalizedEmail = normalizeEmail(req.body.email);
  const otp = String(req.body.otp || "");

  if (!isEmailValid(normalizedEmail) || !/^\d{6}$/.test(otp)) {
    res.status(400);
    throw new Error("Enter a valid email and 6-digit OTP.");
  }

  const record = await getValidOtpRecord({
    email: normalizedEmail,
    purpose: "password-reset",
    otp,
  });

  if (!record) {
    res.status(400);
    throw new Error("Invalid or expired OTP");
  }

  const user = await User.findById(record.payload.userId);

  if (!user) {
    res.status(404);
    throw new Error("Account not found");
  }

  await AuthOtp.deleteMany({ email: user.email, purpose: "password-reset" });

  res.json({
    success: true,
    resetToken: createToken({
      sub: user._id.toString(),
      email: user.email,
      purpose: "password-reset",
      passwordFingerprint: passwordFingerprint(user.password),
    }, { expiresIn: "10m" }),
    message: "OTP verified. Create your new password.",
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const verification = verifyToken(String(req.body.resetToken || ""));
  const password = String(req.body.password || "");
  const confirmPassword = String(req.body.confirmPassword || "");

  if (verification?.purpose !== "password-reset" || !verification.sub) {
    res.status(401);
    throw new Error("Password reset verification expired. Please request a new OTP.");
  }
  const passwordError = passwordValidationMessage(password);
  if (passwordError) { res.status(400); throw new Error(passwordError); }
  if (password !== confirmPassword) {
    res.status(400);
    throw new Error("New password and confirm password must match.");
  }

  const user = await User.findById(verification.sub);
  if (!user || ["Blocked", "Deleted"].includes(user.status) || user.email !== normalizeEmail(verification.email)) {
    res.status(404);
    throw new Error("Account not found.");
  }
  if (verification.passwordFingerprint !== passwordFingerprint(user.password)) {
    res.status(401);
    throw new Error("This password reset verification has already been used. Please request a new OTP.");
  }
  if (isPasswordValid(password, user.password)) {
    res.status(400);
    throw new Error("New password must be different from your current password.");
  }

  user.password = hashPassword(password);
  await user.save();

  res.json({ success: true, message: "Password updated successfully. Please login with your new password." });
});

export const requestAccountPasswordOtp = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.user.email);
  const otp = createOtp();
  const otpRecord = await saveOtp({
    email,
    phone: req.user.phone,
    purpose: "account-password-change",
    otp,
    payload: { userId: req.user._id.toString() },
  });

  await sendOtpMail({
    to: email,
    name: req.user.name,
    otp,
    purpose: "account-password-change",
  });

  res.json({
    success: true,
    email,
    sendCount: otpRecord.sendCount,
    message: "Password change OTP sent to your email.",
  });
});

export const verifyAccountPasswordOtp = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.user.email);
  const otp = String(req.body.otp || "");

  if (!/^\d{6}$/.test(otp)) {
    res.status(400);
    throw new Error("Enter a valid 6-digit OTP.");
  }

  const record = await getValidOtpRecord({
    email,
    purpose: "account-password-change",
    otp,
  });

  if (!record || String(record.payload?.userId || "") !== req.user._id.toString()) {
    res.status(400);
    throw new Error("Invalid or expired OTP.");
  }

  await AuthOtp.deleteMany({ email, purpose: "account-password-change" });

  res.json({
    success: true,
    changeToken: createToken({
      sub: req.user._id.toString(),
      email,
      purpose: "account-password-change",
      passwordFingerprint: passwordFingerprint(req.user.password),
    }, { expiresIn: "10m" }),
    message: "OTP verified. Enter your new password.",
  });
});

export const changeAccountPassword = asyncHandler(async (req, res) => {
  const verification = verifyToken(String(req.body.changeToken || ""));
  const password = String(req.body.password || "");
  const confirmPassword = String(req.body.confirmPassword || "");
  const userId = req.user._id.toString();

  if (
    verification?.purpose !== "account-password-change"
    || verification.sub !== userId
    || normalizeEmail(verification.email) !== normalizeEmail(req.user.email)
  ) {
    res.status(401);
    throw new Error("Password change verification expired. Please request a new OTP.");
  }

  const passwordError = passwordValidationMessage(password);
  if (passwordError) { res.status(400); throw new Error(passwordError); }
  if (password !== confirmPassword) {
    res.status(400);
    throw new Error("New password and confirm password must match.");
  }
  if (verification.passwordFingerprint !== passwordFingerprint(req.user.password)) {
    res.status(401);
    throw new Error("This password verification has already been used. Please request a new OTP.");
  }
  if (isPasswordValid(password, req.user.password)) {
    res.status(400);
    throw new Error("New password must be different from your current password.");
  }

  req.user.password = hashPassword(password);
  await req.user.save();

  res.json({ success: true, message: "Password updated successfully." });
});

export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password, loginType = "admin" } = req.body;
  const adminUser = await AdminUser.findOne({
    email: email?.trim().toLowerCase(),
    status: 1,
  });

  const isDeliveryPartner = adminUser?.role === "delivery_partner";
  const isRequestedRole = loginType === "delivery" ? isDeliveryPartner : !isDeliveryPartner;

  if (!adminUser || !adminUser.jwtAuth || !isRequestedRole || !isPasswordValid(password, adminUser.password)) {
    res.status(401);
    throw new Error(loginType === "delivery" ? "Invalid delivery partner email or password" : "Invalid admin email or password");
  }

  sendAdminAuthResponse(res, adminUser);
});

export const quickLoginDeliveryPartner = asyncHandler(async (req, res) => {
  const quickLoginEnabled = process.env.NODE_ENV !== "production" || process.env.DELIVERY_QUICK_LOGIN_ENABLED === "true";

  if (!quickLoginEnabled) {
    res.status(403);
    throw new Error("Delivery quick login is not enabled.");
  }

  const adminUser = await ensureDeliveryPartnerAccount();

  if (!adminUser || !adminUser.jwtAuth) {
    res.status(404);
    throw new Error("Delivery partner account is not available. Configure DELIVERY_PARTNER_EMAIL and DELIVERY_PARTNER_PASSWORD.");
  }

  sendAdminAuthResponse(res, adminUser);
});

export const getProfile = asyncHandler(async (req, res) => {
  sendAuthResponse(res, req.user);
});

export const updateAdminProfile = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = normalizeEmail(req.body.email);

  if (!name || !isEmailValid(email)) {
    res.status(400);
    throw new Error("Valid admin name and email are required.");
  }

  const duplicate = await AdminUser.findOne({ email, _id: { $ne: req.admin._id } });
  if (duplicate) {
    res.status(409);
    throw new Error("Admin email is already in use.");
  }

  req.admin.name = name;
  req.admin.email = email;
  await req.admin.save();
  sendAdminAuthResponse(res, req.admin);
});

const deliveryPartnerAccountView = (partner) => ({
  _id: partner._id,
  name: partner.name,
  email: partner.email,
  role: "delivery-partner",
  status: partner.status === 1 ? "Active" : "Inactive",
  createdAt: partner.createdAt,
  updatedAt: partner.updatedAt,
});

export const getDeliveryPartnerAccounts = asyncHandler(async (_req, res) => {
  const partners = await AdminUser.find({ role: "delivery_partner" }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: partners.map(deliveryPartnerAccountView) });
});

export const createDeliveryPartnerAccount = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || "");

  if (name.length < 2 || name.length > 80) {
    res.status(400);
    throw new Error("Enter a valid delivery partner name.");
  }
  if (!isEmailValid(email)) {
    res.status(400);
    throw new Error("Enter a valid delivery partner email address.");
  }
  const passwordError = passwordValidationMessage(password);
  if (passwordError) {
    res.status(400);
    throw new Error(passwordError);
  }
  if (await AdminUser.exists({ email })) {
    res.status(409);
    throw new Error("An admin or delivery partner account already uses this email.");
  }

  const partner = await AdminUser.create({
    name,
    email,
    password: hashPassword(password),
    role: "delivery_partner",
    access: ["delivery"],
    jwtAuth: true,
    status: 1,
  });
  res.status(201).json({
    success: true,
    data: deliveryPartnerAccountView(partner),
    message: "Delivery partner account created successfully.",
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ status: { $ne: "Deleted" } }).select("-password").sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: users });
});

export const updateUser = asyncHandler(async (req, res) => {
  const allowedFields = ["name", "phone", "email", "city", "status"];
  const update = allowedFields.reduce((payload, field) => {
    if (req.body[field] !== undefined) {
      payload[field] = field === "email"
        ? normalizeEmail(req.body[field])
        : field === "phone"
          ? normalizePhone(req.body[field])
          : typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
    }

    return payload;
  }, {});

  if (update.name !== undefined && (update.name.length < 2 || update.name.length > 80)) {
    res.status(400);
    throw new Error("Enter a valid full name.");
  }
  if (update.email !== undefined && !isEmailValid(update.email)) {
    res.status(400);
    throw new Error("Please enter a valid email address.");
  }
  if (update.phone !== undefined && !isPhoneValid(update.phone)) {
    res.status(400);
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }
  if (update.city !== undefined && update.city.length > 80) {
    res.status(400);
    throw new Error("City must be 80 characters or fewer.");
  }
  if (update.email !== undefined || update.phone !== undefined) {
    const duplicate = await findDuplicateAccount({
      email: update.email,
      phone: update.phone,
      excludeId: req.params.id,
    });
    rejectDuplicateAccount(res, duplicate, update.email, update.phone);
  }

  const user = await User.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  }).select("-password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.json({ success: true, data: user });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status: "Deleted", deletedAt: new Date() },
    { new: true }
  ).select("-password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.json({ success: true, data: user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  if (req.body.savedLocation !== undefined && req.body.name === undefined && req.body.phone === undefined) {
    const nextLocation = normalizeSavedLocation(req.body.savedLocation);
    req.user.savedLocation = nextLocation.label ? nextLocation : null;
    await req.user.save();
    sendAuthResponse(res, req.user);
    return;
  }

  const { name, phone } = req.body;
  const cleanName = String(name || "").trim();
  const normalizedPhone = normalizePhone(phone);
  const gender = String(req.body.gender || "").trim();

  if (cleanName.length < 2 || cleanName.length > 80) {
    res.status(400);
    throw new Error("Enter a valid full name.");
  }
  if (!isPhoneValid(normalizedPhone)) {
    res.status(400);
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }
  if (gender && !["Male", "Female"].includes(gender)) {
    res.status(400);
    throw new Error("Select Male or Female for gender.");
  }
  const duplicate = await findDuplicateAccount({ phone: normalizedPhone, excludeId: req.user._id });
  rejectDuplicateAccount(res, duplicate, "", normalizedPhone);

  req.user.name = cleanName;
  req.user.phone = normalizedPhone;
  req.user.gender = gender;
  if (req.body.savedLocation !== undefined) {
    const nextLocation = normalizeSavedLocation(req.body.savedLocation);
    req.user.savedLocation = nextLocation.label ? nextLocation : null;
  }
  await req.user.save();

  sendAuthResponse(res, req.user);
});

export const getGiftCoupons = asyncHandler(async (req, res) => {
  const now = Date.now();
  const [adminCoupons, legacyCoupons] = await Promise.all([
    Coupon.find({ status: "Active" }).sort({ createdAt: -1 }).lean(),
    Promise.resolve(ensureGiftCouponArray(req.user).map(serializeDocument)),
  ]);
  const coupons = [...adminCoupons.map(couponView), ...legacyCoupons]
    .map((coupon) => ({
      ...coupon,
      status: coupon.status === "Active" && coupon.expiresAt && new Date(coupon.expiresAt).getTime() <= now
        ? "Expired"
        : coupon.status,
    }))
    .sort((left, right) => new Date(right.issuedAt || right.createdAt) - new Date(left.issuedAt || left.createdAt));

  res.json({ success: true, data: coupons });
});

export const getAccountNotifications = asyncHandler(async (req, res) => {
  const notifications = ensureNotificationArray(req.user);
  if (!notifications.length) {
    notifications.push({
      title: "Welcome to your account",
      message: "Your order, delivery and offer updates will appear here.",
      type: "account",
      link: "/account",
    });
    await req.user.save();
  }

  const data = notifications
    .map(serializeDocument)
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  res.json({ success: true, data });
});

export const markAccountNotificationRead = asyncHandler(async (req, res) => {
  const notification = ensureNotificationArray(req.user).id(req.params.notificationId);
  if (!notification) {
    res.status(404);
    throw new Error("Notification not found.");
  }

  notification.read = true;
  await req.user.save();
  res.json({ success: true, data: serializeDocument(notification) });
});

export const markAllAccountNotificationsRead = asyncHandler(async (req, res) => {
  ensureNotificationArray(req.user).forEach((notification) => {
    notification.read = true;
  });
  await req.user.save();
  res.json({ success: true, message: "All notifications marked as read." });
});

export const getSavedAddresses = asyncHandler(async (req, res) => {
  res.json({ success: true, data: savedAddresses(req.user) });
});

export const createSavedAddress = asyncHandler(async (req, res) => {
  const addresses = ensureSavedAddressArray(req.user);
  if (addresses.length >= 5) {
    res.status(400);
    throw new Error("You can save a maximum of 5 addresses.");
  }

  const address = normalizeSavedAddress(req.body);
  address.isDefault = address.isDefault || addresses.length === 0;
  if (address.isDefault) addresses.forEach((item) => { item.isDefault = false; });
  addresses.push(address);
  await req.user.save();

  const created = req.user.addresses[req.user.addresses.length - 1];
  res.status(201).json({
    success: true,
    data: created.toObject(),
    addresses: savedAddresses(req.user),
  });
});

export const updateSavedAddress = asyncHandler(async (req, res) => {
  const addresses = ensureSavedAddressArray(req.user);
  const address = addresses.id(req.params.addressId);
  if (!address) {
    res.status(404);
    throw new Error("Saved address not found.");
  }

  const update = normalizeSavedAddress(req.body);
  if (update.isDefault) addresses.forEach((item) => { item.isDefault = false; });
  Object.assign(address, update);
  if (!addresses.some((item) => item.isDefault)) address.isDefault = true;
  await req.user.save();

  res.json({ success: true, data: address.toObject(), addresses: savedAddresses(req.user) });
});

export const deleteSavedAddress = asyncHandler(async (req, res) => {
  const addresses = ensureSavedAddressArray(req.user);
  const address = addresses.id(req.params.addressId);
  if (!address) {
    res.status(404);
    throw new Error("Saved address not found.");
  }

  const wasDefault = address.isDefault;
  address.deleteOne();
  if (wasDefault && addresses.length) addresses[0].isDefault = true;
  await req.user.save();

  res.json({ success: true, data: savedAddresses(req.user) });
});
