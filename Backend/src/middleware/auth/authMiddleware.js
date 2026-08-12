import asyncHandler from "../asyncHandler.js";
import User from "../../models/auth/User.js";
import { verifyToken } from "../../utils/auth/token.js";

export const protect = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const payload = token ? verifyToken(token) : null;

  if (!payload?.id) {
    res.status(401);
    throw new Error("Not authorized");
  }

  const user = await User.findById(payload.id);

  if (!user || ["Blocked", "Deleted"].includes(user.status)) {
    res.status(401);
    throw new Error("User account is unavailable");
  }

  req.user = user;
  next();
});

export const attachUserIfAuthenticated = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";

  if (!token) {
    next();
    return;
  }

  const payload = verifyToken(token);
  if (!payload?.id) {
    res.status(401);
    throw new Error("Customer session is invalid or expired");
  }

  const user = await User.findById(payload.id);
  if (!user || ["Blocked", "Deleted"].includes(user.status)) {
    res.status(401);
    throw new Error("User account is unavailable");
  }

  req.user = user;
  next();
});
