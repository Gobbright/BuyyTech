import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import healthRoutes from "../routes/health/healthRoutes.js";
import authRoutes from "../routes/auth/authRoutes.js";
import categoryRoutes from "../routes/categories/categoryRoutes.js";
import enquiryRoutes from "../routes/enquiries/enquiryRoutes.js";
import locationRoutes from "../routes/locations/locationRoutes.js";
import orderRoutes from "../routes/orders/orderRoutes.js";
import paymentRoutes from "../routes/payments/paymentRoutes.js";
import { handleRazorpayWebhook } from "../controllers/payments/paymentController.js";
import productRoutes from "../routes/products/productRoutes.js";
import shopItemRoutes from "../routes/shop-items/shopItemRoutes.js";
import videoCallRoutes from "../routes/video-calls/videoCallRoutes.js";
import mediaRoutes from "../routes/media/mediaRoutes.js";
import adminToolsRoutes from "../routes/admin-tools/adminToolsRoutes.js";
import marketingRoutes from "../routes/marketing/marketingRoutes.js";
import { notFound, errorHandler } from "../middleware/errorMiddleware.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsPath = path.resolve(__dirname, "../../uploads");
const configuredClientOrigins = String(process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const productionClientOrigins =
  process.env.NODE_ENV === "production"
    ? [
        "https://buyytech.com",
        "https://www.buyytech.com",
      ]
    : [];
const allowedOrigins = [...new Set([...configuredClientOrigins, ...productionClientOrigins])];
const isAllowedDevelopmentOrigin = (origin = "") =>
  process.env.NODE_ENV !== "production" &&
  /^http:\/\/(?:localhost|127\.0\.0\.1):(?:417\d|517\d)$/.test(origin);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again shortly." },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts. Please wait and retry." },
});

app.disable("x-powered-by");
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || isAllowedDevelopmentOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use("/api", apiLimiter);
app.post(
  "/api/payments/razorpay/webhook",
  express.raw({ type: "application/json", limit: "256kb" }),
  handleRazorpayWebhook
);
app.use(express.json({ limit: "8mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(uploadsPath, { immutable: true, maxAge: "30d" }));


app.use("/api/health", healthRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/admin-tools", adminToolsRoutes);
app.use("/api/marketing", marketingRoutes);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/products", productRoutes);
app.use("/api/shop-items", shopItemRoutes);
app.use("/api/video-calls", videoCallRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
