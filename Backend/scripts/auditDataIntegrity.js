import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import AdminUser from "../src/models/auth/AdminUser.js";
import User from "../src/models/auth/User.js";
import Category from "../src/models/categories/Category.js";
import Enquiry from "../src/models/enquiries/Enquiry.js";
import Coupon from "../src/models/marketing/Coupon.js";
import MarketingMessage from "../src/models/marketing/MarketingMessage.js";
import Order from "../src/models/orders/Order.js";
import PaymentSetting from "../src/models/payments/PaymentSetting.js";
import PaymentTransaction from "../src/models/payments/PaymentTransaction.js";
import { getAllProductModels, LegacyProduct } from "../src/models/products/Product.js";
import ShopItem from "../src/models/shop-items/ShopItem.js";
import VideoCall from "../src/models/video-calls/VideoCall.js";
import { ALLOWED_MEDIA_MIME_TYPES } from "../src/utils/uploads/gridFsMedia.js";

const mongoUri =
  process.env.DATA_AUDIT_MONGO_URI ||
  process.env.LIVE_MONGO_URI ||
  process.env.MONGO_URI;

if (!mongoUri) throw new Error("MONGO_URI is not configured.");
if (process.env.DATA_AUDIT_MONGO_URI) process.env.LIVE_MONGO_URI = process.env.DATA_AUDIT_MONGO_URI;

const checks = [];
const record = (name, count, details = {}) => {
  checks.push({ name, ok: count === 0, issueCount: count, ...details });
};
const idSet = (rows) => new Set(rows.map((row) => String(row._id)));
const missingReferences = (values, knownIds) =>
  values.filter(Boolean).filter((value) => !knownIds.has(String(value))).length;

const gridFsReferencePattern = /(?:^https?:\/\/[^/]+)?\/api\/media\/([a-f\d]{24})(?:[?#][^\s"'<>]*)?/gi;
const legacyUploadPattern = /\/uploads\/[^?#\s"'<>]+/gi;

const collectMediaReferences = (value, references, legacyReferences, seen = new Set()) => {
  if (typeof value === "string") {
    for (const match of value.matchAll(gridFsReferencePattern)) references.add(match[1].toLowerCase());
    for (const match of value.matchAll(legacyUploadPattern)) legacyReferences.add(match[0]);
    return;
  }
  if (!value || typeof value !== "object" || value instanceof Date || Buffer.isBuffer(value)) return;
  if (seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) value.forEach((item) => collectMediaReferences(item, references, legacyReferences, seen));
  else Object.values(value).forEach((item) => collectMediaReferences(item, references, legacyReferences, seen));
};

const validateDocuments = async (name, model) => {
  const documents = await model.find();
  const invalidPaths = {};
  let invalidDocuments = 0;

  for (const document of documents) {
    const validationError = document.validateSync();
    if (!validationError) continue;
    invalidDocuments += 1;
    for (const path of Object.keys(validationError.errors || {})) {
      invalidPaths[path] = (invalidPaths[path] || 0) + 1;
    }
  }

  record(`${name} schema validation`, invalidDocuments, {
    documents: documents.length,
    invalidPaths,
  });
  return documents;
};

const duplicateValueCount = async (model, field) => {
  const rows = await model.aggregate([
    { $match: { [field]: { $type: "string", $nin: ["", null] } } },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $count: "total" },
  ]);
  return Number(rows[0]?.total || 0);
};

try {
  await connectDB();

  const users = await validateDocuments("Users", User);
  const admins = await validateDocuments("Admin users", AdminUser);
  const categories = await validateDocuments("Categories", Category);
  const orders = await validateDocuments("Orders", Order);
  const transactions = await validateDocuments("Payment transactions", PaymentTransaction);
  await validateDocuments("Payment settings", PaymentSetting);
  await validateDocuments("Enquiries", Enquiry);
  const videoCalls = await validateDocuments("Video calls", VideoCall);
  const shopItems = await validateDocuments("Cart and wishlist", ShopItem);
  const coupons = await validateDocuments("Coupons", Coupon);
  const messages = await validateDocuments("Marketing messages", MarketingMessage);

  const productGroups = [];
  for (const { category, model } of getAllProductModels()) {
    const documents = await validateDocuments(`${category} products`, model);
    productGroups.push({ category, documents });
  }
  const legacyProducts = await validateDocuments("Legacy products", LegacyProduct);

  record("Duplicate customer emails", await duplicateValueCount(User, "email"));
  record("Duplicate customer phones", await duplicateValueCount(User, "phone"));
  record("Duplicate admin emails", await duplicateValueCount(AdminUser, "email"));
  record("Duplicate category names", await duplicateValueCount(Category, "name"));
  record("Duplicate category codes", await duplicateValueCount(Category, "categoryCode"));
  record("Duplicate coupon codes", await duplicateValueCount(Coupon, "code"));

  const allProducts = productGroups.flatMap(({ category, documents }) =>
    documents.map((document) => ({ category, document })),
  );
  const productCodes = allProducts
    .map(({ document }) => String(document.productCode || "").trim())
    .filter(Boolean);
  const repeatedProductCodes = productCodes.length - new Set(productCodes).size;
  record("Duplicate product codes across collections", repeatedProductCodes);

  const addressIssues = users.filter((user) => {
    const addresses = Array.isArray(user.addresses) ? user.addresses : [];
    const defaultCount = addresses.filter((address) => address.isDefault).length;
    return addresses.length > 5 || (addresses.length > 0 && defaultCount !== 1);
  }).length;
  record("Customer address max-five and default rules", addressIssues);

  const categoryStateIssues = categories.filter(
    (category) =>
      ![0, 1].includes(Number(category.status)) ||
      Boolean(category.isActive) !== (Number(category.status) === 1),
  ).length;
  record("Category active state consistency", categoryStateIssues);

  let activeProductIssues = 0;
  for (const { category, document: product } of allProducts) {
    if (Number(product.status) !== 1) continue;
    const images = [...new Set((product.images || []).filter(Boolean).map(String))];
    const sizeQuantities = Array.isArray(product.sizeQuantities) ? product.sizeQuantities : [];
    const sizeStock = sizeQuantities.reduce((total, row) => total + Number(row.quantity || 0), 0);
    const invalid =
      product.category !== category ||
      images.length < 2 ||
      images.length > 5 ||
      String(product.image || "") !== String(images[0] || "") ||
      (product.imageNames?.length || 0) !== images.length ||
      (sizeQuantities.length > 0 && Number(product.stock || 0) !== sizeStock);
    if (invalid) activeProductIssues += 1;
  }
  record("Active product image, category, and stock consistency", activeProductIssues);

  const userIds = idSet(users);
  const adminIds = idSet(admins);
  const orderIds = idSet(orders);
  record("Orders linked to existing customers", missingReferences(orders.map((order) => order.userId), userIds));
  record("Cart and wishlist linked to existing customers", missingReferences(shopItems.map((item) => item.userId), userIds));
  record("Video calls linked to existing customers", missingReferences(videoCalls.map((call) => call.user), userIds));
  record(
    "Payments linked to existing orders",
    missingReferences(transactions.map((transaction) => transaction.orderId), orderIds),
  );
  record("Coupons linked to existing admins", missingReferences(coupons.map((coupon) => coupon.createdBy), adminIds));
  record(
    "Marketing history linked to existing admins",
    missingReferences(messages.map((message) => message.createdBy), adminIds),
  );

  const referencedMediaIds = new Set();
  const legacyMediaReferences = new Set();
  const auditedDocuments = [
    ...users,
    ...admins,
    ...categories,
    ...orders,
    ...videoCalls,
    ...shopItems,
    ...coupons,
    ...messages,
    ...legacyProducts,
    ...allProducts.map(({ document }) => document),
  ];
  auditedDocuments.forEach((document) =>
    collectMediaReferences(document.toObject ? document.toObject() : document, referencedMediaIds, legacyMediaReferences)
  );

  const referencedObjectIds = [...referencedMediaIds].map((id) => new mongoose.Types.ObjectId(id));
  const mediaFiles = referencedObjectIds.length
    ? await mongoose.connection.db.collection("media.files")
        .find({ _id: { $in: referencedObjectIds } })
        .project({ _id: 1, length: 1, chunkSize: 1, contentType: 1 })
        .toArray()
    : [];
  const storedMediaIds = new Set(mediaFiles.map((file) => String(file._id)));
  const missingMediaIds = [...referencedMediaIds].filter((id) => !storedMediaIds.has(id));
  record("Referenced GridFS media files exist", missingMediaIds.length, {
    references: referencedMediaIds.size,
    storedFiles: mediaFiles.length,
    missingIds: missingMediaIds,
  });

  const invalidMediaTypes = mediaFiles.filter((file) => !ALLOWED_MEDIA_MIME_TYPES.has(file.contentType));
  record("Referenced GridFS media types are allowed", invalidMediaTypes.length, {
    invalidIds: invalidMediaTypes.map((file) => String(file._id)),
  });

  const chunkCounts = referencedObjectIds.length
    ? await mongoose.connection.db.collection("media.chunks").aggregate([
        { $match: { files_id: { $in: referencedObjectIds } } },
        { $group: { _id: "$files_id", count: { $sum: 1 } } },
      ]).toArray()
    : [];
  const chunksByFile = new Map(chunkCounts.map((row) => [String(row._id), Number(row.count || 0)]));
  const incompleteMedia = mediaFiles.filter((file) => {
    const expectedChunks = Math.ceil(Number(file.length || 0) / Number(file.chunkSize || 255 * 1024));
    return expectedChunks < 1 || chunksByFile.get(String(file._id)) !== expectedChunks;
  });
  record("Referenced GridFS media chunks are complete", incompleteMedia.length, {
    invalidIds: incompleteMedia.map((file) => String(file._id)),
  });
  record("No legacy local upload references", legacyMediaReferences.size, {
    references: [...legacyMediaReferences].sort(),
  });

  const issueCount = checks.reduce((total, check) => total + check.issueCount, 0);
  console.log(JSON.stringify({
    database: mongoose.connection.name,
    isLocal: /localhost|127\.0\.0\.1|::1/i.test(mongoose.connection.host),
    healthy: issueCount === 0,
    issueCount,
    checks,
  }, null, 2));

  if (issueCount > 0) process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
