import { Readable } from "stream";
import { ZipArchive } from "archiver";
import mongoose from "mongoose";
import asyncHandler from "../../middleware/asyncHandler.js";
import AdminUser from "../../models/auth/AdminUser.js";
import User from "../../models/auth/User.js";
import Enquiry from "../../models/enquiries/Enquiry.js";
import Order from "../../models/orders/Order.js";
import { getAllProductModels } from "../../models/products/Product.js";
import VideoCall from "../../models/video-calls/VideoCall.js";
import { ALLOWED_MEDIA_MIME_TYPES, getMediaBucket } from "../../utils/uploads/gridFsMedia.js";

const safeFileName = (value = "media") =>
  String(value || "media")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140) || "media";

const dateStamp = () => new Date().toISOString().replace(/[:.]/g, "-");

const mediaQuery = { contentType: { $in: [...ALLOWED_MEDIA_MIME_TYPES] } };

const mediaItem = (file) => ({
  id: String(file._id),
  url: `/api/media/${file._id}`,
  name: file.metadata?.originalName || file.filename,
  storedName: file.filename,
  contentType: file.contentType,
  size: file.length,
  uploadedAt: file.uploadDate,
  kind: file.metadata?.kind || "image",
  legacyPath: file.metadata?.legacyPath || "",
});

const startZip = (res, filename) => {
  res.set({
    "Content-Type": "application/zip",
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Cache-Control": "no-store",
  });

  const archive = new ZipArchive({ zlib: { level: 0 } });
  archive.on("warning", (error) => {
    if (error.code !== "ENOENT") archive.abort();
  });
  archive.on("error", (error) => {
    if (!res.headersSent) res.status(500).json({ success: false, message: "Download archive could not be created." });
    else res.destroy(error);
  });
  res.once("close", () => {
    if (!res.writableEnded) archive.abort();
  });
  archive.pipe(res);
  return archive;
};

const jsonCollectionStream = (collection) => Readable.from((async function* streamDocuments() {
  yield "[\n";
  let first = true;
  for await (const document of collection.find({})) {
    if (!first) yield ",\n";
    first = false;
    yield JSON.stringify(document);
  }
  yield "\n]\n";
})());

const numericMetric = (value) => {
  const metric = Number(value || 0);
  return Number.isFinite(metric) ? metric : 0;
};

const configuredStorageLimit = () => {
  const limitMb = numericMetric(process.env.MONGODB_STORAGE_LIMIT_MB);
  return limitMb > 0 ? limitMb * 1024 * 1024 : 0;
};

const collectionStorageStats = async (database, collection) => {
  const name = collection.name;
  try {
    const stats = await database.command({ collStats: name, scale: 1 });
    const storageSize = numericMetric(stats.storageSize);
    const indexSize = numericMetric(stats.totalIndexSize);
    return {
      name,
      type: collection.type || "collection",
      documents: numericMetric(stats.count),
      dataSize: numericMetric(stats.size),
      averageDocumentSize: numericMetric(stats.avgObjSize),
      storageSize,
      indexes: numericMetric(stats.nindexes),
      indexSize,
      totalSize: storageSize + indexSize,
      isGridFs: name === "media.files" || name === "media.chunks",
      available: true,
    };
  } catch {
    return {
      name,
      type: collection.type || "collection",
      documents: 0,
      dataSize: 0,
      averageDocumentSize: 0,
      storageSize: 0,
      indexes: 0,
      indexSize: 0,
      totalSize: 0,
      isGridFs: name === "media.files" || name === "media.chunks",
      available: false,
    };
  }
};

const recentReviewCount = async (since) => {
  const counts = await Promise.all(getAllProductModels().map(async ({ model }) => {
    const [result] = await model.aggregate([
      { $unwind: "$reviews" },
      { $match: { "reviews.createdAt": { $gte: since } } },
      { $count: "total" },
    ]);
    return numericMetric(result?.total);
  }));
  return counts.reduce((total, count) => total + count, 0);
};

const notificationKeys = [
  "orders",
  "returns",
  "payments",
  "reviews",
  "users",
  "videoCalls",
  "enquiries",
  "delivery",
];

const notificationReadAt = (admin, key) => {
  const value = admin?.notificationReadAt?.get?.(key) || admin?.notificationReadAt?.[key];
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date : null;
};

const afterNotificationRead = (admin, key, field = "createdAt") => {
  const readAt = notificationReadAt(admin, key);
  return readAt ? { [field]: { $gt: readAt } } : {};
};

export const getAdminNotificationCounts = asyncHandler(async (req, res) => {
  const recentSince = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const reviewReadAt = notificationReadAt(req.admin, "reviews");
  const reviewSince = reviewReadAt && reviewReadAt > recentSince ? reviewReadAt : recentSince;
  const deliveryFilter = {
    paymentStatus: "Verified",
    status: { $in: ["Confirmed", "Packed", "Shipped"] },
    deliveryStatus: { $nin: ["Delivered", "Returned", "Cancelled"] },
    ...afterNotificationRead(req.admin, "delivery", "updatedAt"),
    ...(req.admin?.role === "delivery_partner" ? { deliveryPartnerId: req.admin._id } : {}),
  };
  const [orders, returns, paymentPending, paymentFailed, reviews, users, videoCalls, enquiries, delivery] = await Promise.all([
    Order.countDocuments({ status: "Pending", ...afterNotificationRead(req.admin, "orders") }),
    Order.countDocuments({
      "returnRequest.status": "Requested",
      ...afterNotificationRead(req.admin, "returns", "returnRequest.requestedAt"),
    }),
    Order.countDocuments({ paymentStatus: "Pending", ...afterNotificationRead(req.admin, "payments", "updatedAt") }),
    Order.countDocuments({ paymentStatus: "Failed", ...afterNotificationRead(req.admin, "payments", "updatedAt") }),
    recentReviewCount(reviewSince),
    User.countDocuments({
      status: { $ne: "Deleted" },
      createdAt: { $gte: recentSince, ...(notificationReadAt(req.admin, "users") ? { $gt: notificationReadAt(req.admin, "users") } : {}) },
    }),
    VideoCall.countDocuments({
      status: { $in: ["Requested", "Scheduled", "Pending"] },
      ...afterNotificationRead(req.admin, "videoCalls"),
    }),
    Enquiry.countDocuments({ status: "New", ...afterNotificationRead(req.admin, "enquiries") }),
    Order.countDocuments(deliveryFilter),
  ]);

  const can = (permission) => req.adminPermissions?.includes(permission);
  const counts = {
    orders: can("orders") ? orders : 0,
    returns: can("orders") ? returns : 0,
    paymentPending: can("payments") ? paymentPending : 0,
    paymentFailed: can("payments") ? paymentFailed : 0,
    payments: can("payments") ? paymentPending + paymentFailed : 0,
    reviews: can("reviews") ? reviews : 0,
    users: can("users") ? users : 0,
    videoCalls: can("video-calls") ? videoCalls : 0,
    enquiries: can("enquiries") ? enquiries : 0,
    delivery: can("delivery") ? delivery : 0,
  };
  const total = counts.orders + counts.returns + counts.payments + counts.reviews
    + counts.users + counts.videoCalls + counts.enquiries + counts.delivery;
  const definitions = [
    ["orders", "New orders", "Pending orders waiting for confirmation", "/admin/orders"],
    ["returns", "Return requests", "New return or replacement requests", "/admin/returns"],
    ["payments", "Payment attention", "Pending and failed payments to review", "/admin/payments/pending"],
    ["reviews", "New reviews", "Product reviews received in the last 3 days", "/admin/reviews/new"],
    ["users", "New customers", "Accounts created in the last 3 days", "/admin/users"],
    ["videoCalls", "Video call requests", "Requested or scheduled video calls", "/admin/video-calls"],
    ["enquiries", "New enquiries", "Customer enquiries waiting for action", "/admin/enquiries"],
    ["delivery", "Delivery work", "Active delivery orders requiring attention", "/admin/delivery/dashboard"],
  ];

  res.json({
    success: true,
    data: {
      total,
      counts,
      items: definitions
        .filter(([key]) => counts[key] > 0)
        .map(([key, title, detail, path]) => ({ key, title, detail, path, count: counts[key] })),
      calculatedAt: new Date().toISOString(),
    },
  });
});

export const markAdminNotificationsRead = asyncHandler(async (req, res) => {
  const requestedKeys = req.body?.all === true
    ? notificationKeys
    : [...new Set(Array.isArray(req.body?.keys) ? req.body.keys : [])];
  const invalidKeys = requestedKeys.filter((key) => !notificationKeys.includes(key));

  if (!requestedKeys.length || invalidKeys.length) {
    res.status(400);
    throw new Error("Select valid notification categories to mark as read");
  }

  const readAt = new Date();
  const updates = Object.fromEntries(
    requestedKeys.map((key) => [`notificationReadAt.${key}`, readAt])
  );
  await AdminUser.updateOne({ _id: req.admin._id }, { $set: updates });

  res.json({
    success: true,
    message: requestedKeys.length === notificationKeys.length
      ? "All admin notifications marked as read."
      : "Selected admin notifications marked as read.",
    data: { keys: requestedKeys, readAt },
  });
});

export const getDatabaseStorage = asyncHandler(async (_req, res) => {
  const database = mongoose.connection.db;
  if (!database) {
    res.status(503);
    throw new Error("MongoDB is not connected");
  }

  const collectionDefinitions = (await database.listCollections({}, { nameOnly: false }).toArray())
    .filter(({ name }) => !name.startsWith("system."));
  const [databaseStats, collectionStats] = await Promise.all([
    database.command({ dbStats: 1, scale: 1 }),
    Promise.all(collectionDefinitions.map((collection) => collectionStorageStats(database, collection))),
  ]);
  collectionStats.sort((left, right) => right.totalSize - left.totalSize || left.name.localeCompare(right.name));

  const mediaFiles = collectionStats.find(({ name }) => name === "media.files");
  const mediaChunks = collectionStats.find(({ name }) => name === "media.chunks");
  const gridFsFileSummary = mediaFiles
    ? await database.collection("media.files").aggregate([
        { $group: { _id: null, files: { $sum: 1 }, fileBytes: { $sum: "$length" } } },
      ]).next()
    : null;
  const dataSize = numericMetric(databaseStats.dataSize);
  const storageSize = numericMetric(databaseStats.storageSize);
  const indexSize = numericMetric(databaseStats.indexSize);
  const websiteUsedSize = numericMetric(databaseStats.totalSize) || storageSize + indexSize;
  const configuredTotalSize = configuredStorageLimit();
  const reportedTotalSize = numericMetric(databaseStats.fsTotalSize);
  const capacityTotalSize = configuredTotalSize || reportedTotalSize;
  const capacityRemainingSize = capacityTotalSize
    ? Math.max(0, capacityTotalSize - websiteUsedSize)
    : 0;
  const capacityUsagePercent = capacityTotalSize
    ? Math.min(100, (websiteUsedSize / capacityTotalSize) * 100)
    : 0;

  res.json({
    success: true,
    data: {
      database: {
        name: database.databaseName,
        host: mongoose.connection.host || "MongoDB",
        provider: /mongodb\.net$/i.test(mongoose.connection.host || "") ? "MongoDB Atlas" : "MongoDB",
        connected: mongoose.connection.readyState === 1,
        calculatedAt: new Date().toISOString(),
      },
      totals: {
        collections: numericMetric(databaseStats.collections),
        views: numericMetric(databaseStats.views),
        documents: numericMetric(databaseStats.objects),
        dataSize,
        storageSize,
        indexes: numericMetric(databaseStats.indexes),
        indexSize,
        totalSize: websiteUsedSize,
      },
      capacity: {
        totalSize: capacityTotalSize,
        usedSize: websiteUsedSize,
        remainingSize: capacityRemainingSize,
        usagePercent: capacityUsagePercent,
        source: configuredTotalSize
          ? "configured-plan-limit"
          : reportedTotalSize
            ? "cluster-reported"
            : "not-reported",
      },
      gridFs: {
        files: numericMetric(gridFsFileSummary?.files),
        chunks: numericMetric(mediaChunks?.documents),
        fileBytes: numericMetric(gridFsFileSummary?.fileBytes),
        storageSize: numericMetric(mediaFiles?.storageSize) + numericMetric(mediaChunks?.storageSize),
        indexSize: numericMetric(mediaFiles?.indexSize) + numericMetric(mediaChunks?.indexSize),
        totalSize: numericMetric(mediaFiles?.totalSize) + numericMetric(mediaChunks?.totalSize),
      },
      fileSystem: {
        usedSize: numericMetric(databaseStats.fsUsedSize),
        totalSize: numericMetric(databaseStats.fsTotalSize),
      },
      collections: collectionStats,
    },
  });
});

export const listAdminMedia = asyncHandler(async (_req, res) => {
  const files = await getMediaBucket().find(mediaQuery).sort({ uploadDate: -1 }).toArray();
  res.json({
    success: true,
    data: files.map(mediaItem),
    summary: {
      count: files.length,
      bytes: files.reduce((total, file) => total + Number(file.length || 0), 0),
      images: files.filter((file) => String(file.contentType).startsWith("image/")).length,
      videos: files.filter((file) => String(file.contentType).startsWith("video/")).length,
      pdfs: files.filter((file) => file.contentType === "application/pdf").length,
    },
  });
});

export const downloadAdminMedia = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404);
    throw new Error("Media not found");
  }

  const id = new mongoose.Types.ObjectId(req.params.id);
  const bucket = getMediaBucket();
  const file = await bucket.find({ ...mediaQuery, _id: id }).limit(1).next();
  if (!file) {
    res.status(404);
    throw new Error("Media not found");
  }

  res.set({
    "Content-Type": file.contentType,
    "Content-Length": String(file.length),
    "Content-Disposition": `attachment; filename="${safeFileName(file.metadata?.originalName || file.filename)}"`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  getMediaBucket().openDownloadStream(id).pipe(res);
});

export const downloadMediaArchive = asyncHandler(async (req, res) => {
  const requestedIds = [...new Set((req.body?.ids || []).map(String))];
  const downloadAll = req.body?.all === true;
  if (!downloadAll && (!requestedIds.length || requestedIds.some((id) => !mongoose.isValidObjectId(id)))) {
    res.status(400);
    throw new Error("Select at least one valid media file");
  }

  const filter = downloadAll
    ? mediaQuery
    : { ...mediaQuery, _id: { $in: requestedIds.map((id) => new mongoose.Types.ObjectId(id)) } };
  const bucket = getMediaBucket();
  const files = await bucket.find(filter).sort({ uploadDate: -1 }).toArray();
  if (!files.length) {
    res.status(404);
    throw new Error("No media files found to download");
  }

  const archive = startZip(res, `svfs-media-${dateStamp()}.zip`);
  const manifest = files.map(mediaItem);
  archive.append(JSON.stringify(manifest, null, 2), { name: "media-manifest.json" });
  files.forEach((file) => {
    const name = safeFileName(file.metadata?.originalName || file.filename);
    archive.append(bucket.openDownloadStream(file._id), { name: `media/${file._id}-${name}` });
  });
  await archive.finalize();
});

export const downloadDatabaseBackup = asyncHandler(async (_req, res) => {
  const database = mongoose.connection.db;
  if (!database) {
    res.status(503);
    throw new Error("MongoDB is not connected");
  }

  const collections = (await database.listCollections({}, { nameOnly: true }).toArray())
    .map(({ name }) => name)
    .filter((name) => !name.startsWith("system.") && name !== "media.files" && name !== "media.chunks")
    .sort();
  const bucket = getMediaBucket();
  const mediaFiles = await bucket.find({}).sort({ uploadDate: 1 }).toArray();
  const archive = startZip(res, `svfs-full-backup-${dateStamp()}.zip`);
  const databaseStats = await database.command({ dbStats: 1, scale: 1 });

  archive.append(JSON.stringify({
    createdAt: new Date().toISOString(),
    database: database.databaseName,
    collections,
    mediaCount: mediaFiles.length,
    format: "All non-system collections are JSON arrays. Every GridFS file is stored in media/ with media-manifest.json.",
  }, null, 2), { name: "backup-manifest.json" });
  archive.append(JSON.stringify({
    collections: numericMetric(databaseStats.collections),
    documents: numericMetric(databaseStats.objects),
    dataSize: numericMetric(databaseStats.dataSize),
    storageSize: numericMetric(databaseStats.storageSize),
    indexes: numericMetric(databaseStats.indexes),
    indexSize: numericMetric(databaseStats.indexSize),
  }, null, 2), { name: "database-stats.json" });

  collections.forEach((name) => {
    archive.append(jsonCollectionStream(database.collection(name)), { name: `database/${safeFileName(name)}.json` });
  });
  archive.append(JSON.stringify(mediaFiles.map(mediaItem), null, 2), { name: "media-manifest.json" });
  mediaFiles.forEach((file) => {
    const name = safeFileName(file.metadata?.originalName || file.filename);
    archive.append(bucket.openDownloadStream(file._id), { name: `media/${file._id}-${name}` });
  });
  await archive.finalize();
});
