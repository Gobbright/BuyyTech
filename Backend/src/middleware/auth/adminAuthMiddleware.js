import asyncHandler from "../asyncHandler.js";
import AdminUser from "../../models/auth/AdminUser.js";
import { verifyToken } from "../../utils/auth/token.js";

const rolePermissions = {
  main_admin: [
    "dashboard",
    "orders",
    "delivery",
    "payments",
    "billing",
    "category",
    "products",
    "product-add",
    "reviews",
    "users",
    "video-calls",
    "enquiries",
    "media-backup",
    "marketing",
  ],
  orders_manager: ["orders", "delivery", "payments", "billing", "category", "products", "product-add", "reviews"],
  support_viewer: ["users", "video-calls", "enquiries"],
  delivery_partner: ["delivery"],
};

const readBearerToken = (req) => {
  const authorization = req.headers.authorization || "";
  return authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
};

export const protectAdmin = asyncHandler(async (req, res, next) => {
  const payload = verifyToken(readBearerToken(req));

  if (!payload?.id || payload.role === "customer") {
    res.status(401);
    throw new Error("Admin authentication required");
  }

  const admin = await AdminUser.findOne({ _id: payload.id, status: 1, jwtAuth: true });

  if (!admin) {
    res.status(401);
    throw new Error("Admin session is no longer valid");
  }

  req.admin = admin;
  req.adminPermissions = rolePermissions[admin.role] || [];
  next();
});

export const requireAdminPermission = (...permissions) => (req, res, next) => {
  const allowed = permissions.some((permission) => req.adminPermissions?.includes(permission));

  if (!allowed) {
    res.status(403);
    next(new Error("You do not have permission to perform this action"));
    return;
  }

  next();
};

export const requireMainAdmin = (req, res, next) => {
  if (req.admin?.role !== "main_admin") {
    res.status(403);
    next(new Error("Main admin access required"));
    return;
  }

  next();
};

export const requireDeliveryPartner = (req, res, next) => {
  if (req.admin?.role !== "delivery_partner") {
    res.status(403);
    next(new Error("Delivery partner access required"));
    return;
  }

  next();
};
