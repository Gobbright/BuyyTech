export const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const duplicateField = err.code === 11000
    ? Object.keys(err.keyPattern || err.keyValue || {})[0]
    : "";
  const validationStatus = ["ValidationError", "CastError", "MulterError"].includes(err.name) ? 400 : 0;
  const statusCode = err.statusCode || (duplicateField ? 409 : 0) || validationStatus || (res.statusCode === 200 ? 500 : res.statusCode);
  const message = duplicateField === "phone"
    ? "Phone number already registered. Please login or use Forgot password."
    : duplicateField === "email"
      ? "Email already registered. Please login or use Forgot password."
      : err.message || "Server error";
  const publicCode = err.publicCode || (duplicateField === "email"
    ? "EMAIL_ALREADY_REGISTERED"
    : duplicateField === "phone"
      ? "PHONE_ALREADY_REGISTERED"
      : undefined);

  console.error(`[${req.method}] ${req.originalUrl} ${statusCode}:`, err.stack || err.message);

  res.status(statusCode).json({
    success: false,
    message,
    code: publicCode,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};
