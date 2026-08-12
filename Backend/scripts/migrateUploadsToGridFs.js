import "dotenv/config";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { readdir } from "fs/promises";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import Category from "../src/models/categories/Category.js";
import Order from "../src/models/orders/Order.js";
import { getAllProductModels, LegacyProduct } from "../src/models/products/Product.js";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  getMediaBucket,
  MAX_IMAGE_SIZE,
  mediaUrlFor,
  storeValidatedImages,
  storeValidatedLocalImage,
} from "../src/utils/uploads/gridFsMedia.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, "../uploads");
const legacyOriginArgument = process.argv.find((argument) => argument.startsWith("--legacy-origin="));
const legacyAssetOrigin = String(
  legacyOriginArgument?.slice("--legacy-origin=".length) || process.env.LEGACY_ASSET_ORIGIN || ""
).replace(/\/+$/, "");
const copyOnly = process.argv.includes("--copy-only") || process.env.GRIDFS_MIGRATION_COPY_ONLY === "true";
const migratedUrls = new Map();
const totals = {
  mode: copyOnly ? "copy-only" : "copy-and-update",
  files: 0,
  categories: 0,
  products: 0,
  orders: 0,
  skipped: 0,
};

const isLegacyUpload = (value) => typeof value === "string" && value.startsWith("/uploads/");

const localPathFor = (url) => {
  const relativePath = url.slice("/uploads/".length).split("/").join(path.sep);
  const resolved = path.resolve(uploadsRoot, relativePath);
  if (!resolved.startsWith(`${uploadsRoot}${path.sep}`)) throw new Error(`Unsafe legacy media path: ${url}`);
  return resolved;
};

const storeRemoteLegacyImage = async (url, kind) => {
  if (!legacyAssetOrigin) throw new Error("local file missing and LEGACY_ASSET_ORIGIN is not configured");

  const response = await fetch(new URL(url, `${legacyAssetOrigin}/`));
  if (!response.ok || !response.body) throw new Error(`legacy server returned HTTP ${response.status}`);

  const reportedLength = Number(response.headers.get("content-length") || 0);
  if (reportedLength > MAX_IMAGE_SIZE) throw new Error("legacy server image is larger than 5 MB");

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_IMAGE_SIZE) {
      await reader.cancel();
      throw new Error("legacy server image exceeded the 5 MB streaming limit");
    }
    chunks.push(Buffer.from(value));
  }

  const responseMime = String(response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const [stored] = await storeValidatedImages(
    [{
      buffer: Buffer.concat(chunks, total),
      mimetype: ALLOWED_IMAGE_MIME_TYPES.has(responseMime) ? responseMime : "",
      originalname: path.basename(url),
    }],
    { kind, uploaderType: "migration", legacyPath: url, legacyOrigin: legacyAssetOrigin }
  );
  return stored;
};

const migrateUrl = async (url, kind) => {
  if (!isLegacyUpload(url)) return url;
  if (migratedUrls.has(url)) return migratedUrls.get(url);

  const existingFile = await getMediaBucket().find({ "metadata.legacyPath": url }).limit(1).next();
  if (existingFile) {
    const existingUrl = mediaUrlFor(existingFile._id);
    migratedUrls.set(url, existingUrl);
    return existingUrl;
  }

  let stored;
  try {
    stored = await storeValidatedLocalImage(localPathFor(url), {
      kind,
      uploaderType: "migration",
      legacyPath: url,
    });
  } catch (error) {
    try {
      stored = await storeRemoteLegacyImage(url, kind);
    } catch (remoteError) {
      migratedUrls.set(url, url);
      totals.skipped += 1;
      console.warn(`Skipped legacy image ${url}: ${error.message}; ${remoteError.message}`);
      return url;
    }
  }
  migratedUrls.set(url, stored.url);
  totals.files += 1;
  return stored.url;
};

const migrateCategories = async () => {
  for await (const category of Category.find({ image: /^\/uploads\// }).cursor()) {
    const nextImage = await migrateUrl(category.image, "category");
    if (nextImage === category.image || copyOnly) continue;
    category.image = nextImage;
    await category.save({ validateModifiedOnly: true });
    totals.categories += 1;
  }
};

const migrateProducts = async () => {
  const models = [...getAllProductModels().map(({ model }) => model), LegacyProduct];
  const uniqueModels = [...new Map(models.map((model) => [model.collection.name, model])).values()];
  const legacyFilter = {
    $or: [
      { image: /^\/uploads\// },
      { images: /^\/uploads\// },
      { "reviews.image": /^\/uploads\// },
      { "reviews.images": /^\/uploads\// },
    ],
  };

  for (const ProductModel of uniqueModels) {
    for await (const product of ProductModel.find(legacyFilter).cursor()) {
      let changed = false;
      const nextImage = await migrateUrl(product.image, "product");
      if (nextImage !== product.image) {
        product.image = nextImage;
        changed = true;
      }
      const oldImages = product.images || [];
      const nextImages = await Promise.all(oldImages.map((url) => migrateUrl(url, "product")));
      if (nextImages.some((url, index) => url !== oldImages[index])) {
        product.images = nextImages;
        changed = true;
      }
      for (const review of product.reviews || []) {
        const nextReviewImage = await migrateUrl(review.image, "review");
        if (nextReviewImage !== review.image) {
          review.image = nextReviewImage;
          changed = true;
        }
        const oldReviewImages = review.images || [];
        const nextReviewImages = await Promise.all(oldReviewImages.map((url) => migrateUrl(url, "review")));
        if (nextReviewImages.some((url, index) => url !== oldReviewImages[index])) {
          review.images = nextReviewImages;
          changed = true;
        }
      }
      if (!changed || copyOnly) continue;
      await product.save({ validateModifiedOnly: true });
      totals.products += 1;
    }
  }
};

const migrateOrders = async () => {
  for await (const order of Order.find({ "items.image": /^\/uploads\// }).cursor()) {
    let changed = false;
    for (const item of order.items || []) {
      const nextImage = await migrateUrl(item.image, "order-product");
      if (nextImage !== item.image) {
        item.image = nextImage;
        changed = true;
      }
    }
    if (!changed || copyOnly) continue;
    await order.save({ validateModifiedOnly: true });
    totals.orders += 1;
  }
};

const listLocalFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true }).catch((error) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const nested = await Promise.all(entries.map((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? listLocalFiles(fullPath) : [fullPath];
  }));
  return nested.flat();
};

const migrateAllLocalFiles = async () => {
  const files = await listLocalFiles(uploadsRoot);
  for (const filePath of files) {
    const relativePath = path.relative(uploadsRoot, filePath).split(path.sep).join("/");
    const legacyUrl = `/uploads/${relativePath}`;
    const kind = relativePath.split("/")[0]?.replace(/s$/, "") || "legacy";
    await migrateUrl(legacyUrl, kind);
  }
};

export const run = async () => {
  await connectDB();
  await migrateCategories();
  await migrateProducts();
  await migrateOrders();
  await migrateAllLocalFiles();
  console.log(`GridFS migration complete: ${JSON.stringify(totals)}`);
};

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === pathToFileURL(__filename).href) {
  run()
    .catch((error) => {
      console.error("GridFS migration failed:", error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await mongoose.disconnect();
    });
}
