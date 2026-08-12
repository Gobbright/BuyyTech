import "dotenv/config";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import { seedAdminUsers } from "../src/seed/auth/adminUsers.js";
import AdminUser from "../src/models/auth/AdminUser.js";
import User from "../src/models/auth/User.js";
import Category from "../src/models/categories/Category.js";
import { getAllProductModels, getProductModelByCategory } from "../src/models/products/Product.js";
import Order from "../src/models/orders/Order.js";
import PaymentTransaction from "../src/models/payments/PaymentTransaction.js";
import VideoCall from "../src/models/video-calls/VideoCall.js";
import Enquiry from "../src/models/enquiries/Enquiry.js";
import Coupon from "../src/models/marketing/Coupon.js";
import MarketingMessage from "../src/models/marketing/MarketingMessage.js";
import { hashPassword } from "../src/utils/auth/password.js";
import { getMediaBucket, gridFsIdFromUrl, storeValidatedImages } from "../src/utils/uploads/gridFsMedia.js";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const DEMO_EMAIL = "demo.customer@buyytech.com";
const DEMO_PRODUCT_CODE = "BT-DEMO-GRIDFS-001";
const DEMO_COUPON_CODE = "BUYYTECH10";
const Product = getProductModelByCategory("Accessories");
const today = new Date();
const todayText = today.toISOString().slice(0, 10);
const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

const upsert = (Model, filter, values) =>
  Model.findOneAndUpdate(filter, { $set: values }, {
    new: true,
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true,
  });

const gridFsFilesExist = async (urls = []) => {
  const ids = urls.map(gridFsIdFromUrl).filter(Boolean);
  if (ids.length !== urls.length || ids.length < 2) return false;
  const files = await getMediaBucket().find({ _id: { $in: ids } }).toArray();
  return files.length === ids.length;
};

const ensureProductMedia = async (existingProduct) => {
  const existingImages = [...new Set([existingProduct?.image, ...(existingProduct?.images || [])].filter(Boolean))];
  if (existingImages.length >= 2 && await gridFsFilesExist(existingImages.slice(0, 2))) {
    return {
      images: existingImages.slice(0, 5),
      imageNames: existingProduct.imageNames?.length
        ? existingProduct.imageNames.slice(0, 5)
        : ["buyytech-demo-front.png", "buyytech-demo-detail.png"],
    };
  }

  const imagePath = path.resolve(scriptDirectory, "../../frontend/src/assets/hero.png");
  const buffer = await readFile(imagePath);
  const stored = await storeValidatedImages([
    { buffer, mimetype: "image/png", originalname: "buyytech-demo-front.png" },
    { buffer, mimetype: "image/png", originalname: "buyytech-demo-detail.png" },
  ], {
    kind: "product-image",
    uploaderType: "admin-demo-seed",
    seedKey: DEMO_PRODUCT_CODE,
  });
  return {
    images: stored.map((file) => file.url),
    imageNames: stored.map((file) => file.originalName),
  };
};

const repairActiveProductMedia = async () => {
  const imagePath = path.resolve(scriptDirectory, "../../frontend/src/assets/hero.png");
  const buffer = await readFile(imagePath);
  let repaired = 0;

  for (const { model } of getAllProductModels()) {
    const products = await model.find({ status: 1 });
    for (const product of products) {
      const images = [...new Set([product.image, ...(product.images || [])].filter(Boolean))];
      const namesAreComplete = (product.imageNames?.length || 0) === images.length;
      if (images.length >= 2 && namesAreComplete && await gridFsFilesExist(images)) continue;

      const mediaName = String(product.productCode || product._id);
      const stored = await storeValidatedImages([
        { buffer, mimetype: "image/png", originalname: mediaName + "-front.png" },
        { buffer, mimetype: "image/png", originalname: mediaName + "-detail.png" },
      ], {
        kind: "product-image",
        uploaderType: "active-product-gridfs-repair",
        seedKey: mediaName,
      });
      product.image = stored[0].url;
      product.imageName = stored[0].originalName;
      product.images = stored.map((file) => file.url);
      product.imageNames = stored.map((file) => file.originalName);
      await product.save({ validateModifiedOnly: true });
      repaired += 1;
    }
  }

  return repaired;
};

const orderItemFor = (product) => ({
  productId: product._id,
  productCode: product.productCode,
  slug: product.slug,
  name: product.name,
  category: product.category,
  subcategory: product.subcategory,
  image: product.image,
  price: product.price,
  quantity: 1,
  size: "Standard",
  color: "Midnight Blue",
  lineTotal: product.price,
});

const orderData = ({ code, product, user, status, deliveryStatus, paymentStatus = "Verified", extra = {} }) => ({
  orderCode: code,
  userId: user._id,
  email: user.email,
  customer: user.name,
  phone: user.phone,
  category: product.category,
  product: `${product.name} (${product.productCode}) x 1`,
  items: [orderItemFor(product)],
  amount: product.price,
  subtotal: product.originalPrice,
  couponCode: DEMO_COUPON_CODE,
  couponTitle: "BuyyTech Demo Welcome Offer",
  discountPercent: 10,
  couponDiscount: Math.max(0, product.originalPrice - product.price),
  paymentStatus,
  paymentMethod: "Razorpay Test",
  date: todayText,
  time: today.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
  address: "24 Demo Tech Park, Anna Nagar, Chennai, Tamil Nadu 600040",
  addressLine1: "24 Demo Tech Park",
  addressLine2: "Anna Nagar",
  pincode: "600040",
  deliveryArea: "Anna Nagar",
  deliveryDistrict: "Chennai",
  deliveryState: "Tamil Nadu",
  deliveryDays: 3,
  estimatedDeliveryAt: tomorrow,
  status,
  statusHistory: [{ status, changedAt: today, changedBy: "admin-demo-seed" }],
  deliveryStatus,
  ...extra,
});

const seedAdminDemoData = async () => {
  await connectDB();
  await seedAdminUsers();

  const orderIndexes = await Order.collection.indexes();
  if (orderIndexes.some((index) => index.name === "orderId_1")) {
    await Order.collection.dropIndex("orderId_1");
    console.log("Removed stale orders.orderId_1 index; current schema uses orderCode.");
  }

  const [mainAdmin, deliveryPartner] = await Promise.all([
    AdminUser.findOne({ role: "main_admin", status: 1 }),
    AdminUser.findOne({ role: "delivery_partner", status: 1 }),
  ]);
  if (!mainAdmin) throw new Error("Main admin account is unavailable. Run the backend once before seeding.");

  const category = await upsert(Category, { name: "Accessories" }, {
    name: "Accessories",
    categoryCode: "CAT-ACCESSORIES",
    subcategories: ["Wearables", "Chargers", "Cables"],
    status: 1,
    isActive: true,
  });

  const user = await upsert(User, { email: DEMO_EMAIL }, {
    name: "BuyyTech Demo Customer",
    userCode: "USR-BT-DEMO-001",
    email: DEMO_EMAIL,
    phone: "9000000040",
    city: "Chennai",
    gender: "Male",
    password: hashPassword("Demo@123"),
    signupMethod: "email-otp",
    emailVerifiedAt: today,
    role: "customer",
    label: "Demo Customer",
    status: "Active",
    startPath: "/",
    addresses: [{
      label: "Home",
      name: "BuyyTech Demo Customer",
      phone: "9000000040",
      pincode: "600040",
      addressLine1: "24 Demo Tech Park",
      addressLine2: "Anna Nagar",
      deliveryArea: "Anna Nagar",
      deliveryDistrict: "Chennai",
      deliveryState: "Tamil Nadu",
      isDefault: true,
    }],
    giftCoupons: [{
      code: DEMO_COUPON_CODE,
      title: "BuyyTech Welcome Coupon",
      description: "Demo coupon available for admin workflow testing.",
      discountPercent: 10,
      minimumPurchase: 1000,
      status: "Active",
      expiresAt: nextMonth,
    }],
    notifications: [{
      title: "Demo account ready",
      message: "Your BuyyTech demo customer account is ready for workflow testing.",
      type: "account",
      link: "/account",
      read: false,
      createdAt: today,
    }],
  });

  const existingProduct = await Product.findOne({ productCode: DEMO_PRODUCT_CODE });
  const media = await ensureProductMedia(existingProduct);
  const product = await upsert(Product, { productCode: DEMO_PRODUCT_CODE }, {
    name: "BuyyTech Pulse Pro Smartwatch",
    productCode: DEMO_PRODUCT_CODE,
    slug: "buyytech-pulse-pro-smartwatch-bt-demo-gridfs-001",
    category: category.name,
    subcategory: "Wearables",
    price: 4499,
    originalPrice: 4999,
    stock: 25,
    tax: 18,
    discount: 10,
    hsn: "85176290",
    stockStatus: "Active",
    status: 1,
    deletedAt: null,
    image: media.images[0],
    imageName: media.imageNames[0],
    images: media.images,
    imageNames: media.imageNames,
    altText: "BuyyTech Pulse Pro Smartwatch",
    metaTitle: "BuyyTech Pulse Pro Smartwatch",
    metaKeywords: "buyytech, smartwatch, wearable",
    description: "<p>Premium demo smartwatch stored with GridFS product media.</p>",
    reviews: [{
      _id: new mongoose.Types.ObjectId("66b000000000000000000001"),
      userId: user._id,
      email: user.email,
      name: user.name,
      comment: "The display is clear and the admin product workflow works perfectly.",
      rating: 5,
      image: "",
      images: [],
      createdAt: today,
      updatedAt: today,
    }],
    isActive: true,
  });

  const repairedActiveProducts = await repairActiveProductMedia();
  const assigned = deliveryPartner ? { deliveryPartnerId: deliveryPartner._id, deliveryAssignedAt: today } : {};
  const orders = [
    orderData({ code: "BT-ORD-CONFIRMED-001", product, user, status: "Confirmed", deliveryStatus: "Awaiting Partner Assignment" }),
    orderData({ code: "BT-ORD-SHIPPED-001", product, user, status: "Shipped", deliveryStatus: "Out for Delivery", extra: { ...assigned, shippedAt: today } }),
    orderData({ code: "BT-ORD-DELIVERED-001", product, user, status: "Delivered", deliveryStatus: "Delivered", extra: { ...assigned, deliveredAt: today } }),
    orderData({
      code: "BT-ORD-CANCELLED-001",
      product,
      user,
      status: "Cancelled",
      deliveryStatus: "Cancelled",
      paymentStatus: "Refunded",
      extra: { cancelledAt: today, cancelledBy: "admin", cancellationReason: "Demo cancellation workflow" },
    }),
    orderData({
      code: "BT-ORD-UNDELIVERED-001",
      product,
      user,
      status: "Shipped",
      deliveryStatus: "Undelivered",
      extra: { ...assigned, shippedAt: today, deliveryAttempts: 1, lastDeliveryAttemptAt: today },
    }),
    orderData({
      code: "BT-ORD-RETURN-001",
      product,
      user,
      status: "Delivered",
      deliveryStatus: "Returned",
      extra: {
        ...assigned,
        deliveredAt: today,
        returnRequest: {
          type: "Replacement",
          reason: "Demo replacement request for admin workflow verification.",
          pickupAddress: "24 Demo Tech Park, Anna Nagar, Chennai 600040",
          status: "Approved",
          adminNote: "Approved demo request",
          requestedAt: today,
          reviewedAt: today,
        },
      },
    }),
  ];
  for (const order of orders) await upsert(Order, { orderCode: order.orderCode }, order);

  const paymentSeeds = [
    { paymentId: "BT-PAY-COMPLETED-001", status: "Completed", amount: 4499 },
    { paymentId: "BT-PAY-PENDING-001", status: "Created", amount: 2499 },
    { paymentId: "BT-PAY-FAILED-001", status: "Failed", amount: 1599 },
    { paymentId: "BT-PAY-REFUNDED-001", status: "Refunded", amount: 4499 },
  ];
  for (const payment of paymentSeeds) {
    await upsert(PaymentTransaction, { paymentId: payment.paymentId }, {
      ...payment,
      provider: "Razorpay",
      mode: "Test",
      razorpayOrderId: `order_${payment.paymentId.toLowerCase()}`,
      receipt: payment.paymentId.replace("PAY", "RECEIPT"),
      customer: user.name,
      email: user.email,
      phone: user.phone,
      currency: "INR",
      method: "Razorpay Test",
      rawPayload: { source: "admin-demo-seed" },
    });
  }

  await upsert(VideoCall, { email: user.email, phone: user.phone }, {
    user: user._id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    category: "Accessories",
    date: tomorrow.toISOString().slice(0, 10),
    time: "11:30 AM",
    callType: "WhatsApp Video",
    status: "Scheduled",
    adminNotes: "Demo video consultation is ready.",
    scheduledAt: tomorrow,
    lastUpdatedBy: mainAdmin._id,
    statusHistory: [{ status: "Scheduled", changedAt: today, changedBy: mainAdmin.email }],
  });

  await upsert(Enquiry, { email: user.email, phone: user.phone }, {
    name: user.name,
    phone: user.phone,
    email: user.email,
    category: "Product Demo",
    message: "Please share more details about the Pulse Pro Smartwatch.",
    status: "New",
  });

  await upsert(Coupon, { code: DEMO_COUPON_CODE }, {
    code: DEMO_COUPON_CODE,
    title: "BuyyTech Demo Welcome Offer",
    description: "10% discount for complete coupon workflow testing.",
    discountPercent: 10,
    minimumPurchase: 1000,
    maxDiscount: 1000,
    startsAt: today,
    expiresAt: nextMonth,
    status: "Active",
    createdBy: mainAdmin._id,
  });

  await upsert(MarketingMessage, { title: "BuyyTech Demo Offer" }, {
    title: "BuyyTech Demo Offer",
    message: "Use BUYYTECH10 and save 10% on the demo smartwatch.",
    type: "offer",
    link: "/products/buyytech-pulse-pro-smartwatch-bt-demo-gridfs-001",
    image: product.image,
    imageName: product.imageName,
    showOnWebsite: true,
    status: "Active",
    expiresAt: nextMonth,
    publishedAt: today,
    audience: "all",
    recipientCount: 1,
    createdBy: mainAdmin._id,
    createdByName: mainAdmin.name,
  });

  console.log(JSON.stringify({
    database: mongoose.connection.name,
    category: category.name,
    product: product.productCode,
    gridFsImages: product.images.length,
    repairedActiveProducts,
    orders: orders.length,
    payments: paymentSeeds.length,
    user: user.email,
    videoCalls: 1,
    enquiries: 1,
    coupons: 1,
    marketingMessages: 1,
  }, null, 2));
};

seedAdminDemoData()
  .then(() => mongoose.disconnect())
  .catch(async (error) => {
    console.error("Admin demo seed failed:", error);
    await mongoose.disconnect().catch(() => undefined);
    process.exit(1);
  });
