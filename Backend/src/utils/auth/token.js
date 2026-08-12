import jwt from "jsonwebtoken";

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") throw new Error("JWT_SECRET is required in production.");
  return "svfs-development-only-secret-change-before-production";
};

export const createToken = (payload, { expiresIn } = {}) => {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: expiresIn || process.env.JWT_EXPIRES_IN || "7d",
  });
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });
  } catch {
    return null;
  }
};
