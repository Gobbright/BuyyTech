import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { deleteGridFsMedia, storeValidatedImages } from "./gridFsMedia.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, "../../../uploads/products");
const MAX_REVIEW_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024;

const extensionByMime = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const isDataUrlImage = (value) =>
  typeof value === "string" && value.startsWith("data:image/");

export const saveProductImage = async (imageDataUrl, productCode = "product") => {
  if (!isDataUrlImage(imageDataUrl)) {
    return imageDataUrl || "";
  }

  const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);

  if (!match) {
    return "";
  }

  const [, mimeType, base64Data] = match;
  const imageBuffer = Buffer.from(base64Data, "base64");

  if (imageBuffer.byteLength > MAX_PRODUCT_IMAGE_SIZE) {
    throw new Error("Every product image must be 5 MB or smaller.");
  }

  const safeCode = String(productCode || "product").toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const [stored] = await storeValidatedImages(
    [{ buffer: imageBuffer, mimetype: mimeType, originalname: `${safeCode}.${extensionByMime[mimeType] || "png"}` }],
    { kind: "product", uploaderType: "legacy-data-url" }
  );
  return stored.url;
};

export const saveReviewImage = async (imageDataUrl, productCode = "review") => {
  if (!isDataUrlImage(imageDataUrl)) {
    return "";
  }

  const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);

  if (!match) {
    return "";
  }

  const [, mimeType, base64Data] = match;
  const imageBuffer = Buffer.from(base64Data, "base64");

  if (imageBuffer.byteLength > MAX_REVIEW_IMAGE_SIZE) {
    throw new Error("Review image size must be under 5MB.");
  }

  const safeCode = String(productCode || "review").toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const [stored] = await storeValidatedImages(
    [{ buffer: imageBuffer, mimetype: mimeType, originalname: `${safeCode}-review.${extensionByMime[mimeType] || "png"}` }],
    { kind: "review", uploaderType: "legacy-data-url" }
  );
  return stored.url;
};

export const deleteProductImage = async (imagePath = "") => {
  if (await deleteGridFsMedia(imagePath)) return;
  if (!imagePath || !imagePath.startsWith("/uploads/products/")) {
    return;
  }

  const fileName = path.basename(imagePath);
  const filePath = path.join(uploadsRoot, fileName);

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.warn("Product image delete skipped:", error.message);
    }
  }
};
