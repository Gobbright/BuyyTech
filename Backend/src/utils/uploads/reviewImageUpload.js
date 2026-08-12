import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  deleteGridFsMediaMany,
  MAX_IMAGE_SIZE,
  storeValidatedImages,
} from "./gridFsMedia.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, "../../../uploads/reviews");

export const MAX_REVIEW_IMAGES = 5;
export const MAX_REVIEW_IMAGE_SIZE = MAX_IMAGE_SIZE;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_REVIEW_IMAGES,
    fileSize: MAX_REVIEW_IMAGE_SIZE,
    fields: 10,
    fieldSize: 64 * 1024,
    parts: 16,
  },
  fileFilter(req, file, callback) {
    if (file.fieldname !== "images" || !ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      callback(new Error("Review photos must be JPG, PNG, WEBP or GIF."));
      return;
    }
    callback(null, true);
  },
}).array("images", MAX_REVIEW_IMAGES);

export const uploadReviewImages = (req, res, next) => {
  upload(req, res, async (error) => {
    const files = req.files || [];
    if (error) {
      res.status(400);
      next(error);
      return;
    }

    let stored = [];
    try {
      stored = await storeValidatedImages(files, {
        kind: "review",
        uploaderType: "customer",
        uploadedBy: req.user?._id ? String(req.user._id) : undefined,
      });
    } catch (uploadError) {
      res.status(uploadError.statusCode || 400);
      next(uploadError);
      return;
    }

    let committed = false;
    req.reviewImages = stored.map((file) => file.url);
    req.markReviewImagesCommitted = () => {
      committed = true;
    };
    res.once("finish", () => {
      if (!committed && res.statusCode >= 400) {
        deleteGridFsMediaMany(stored.map((file) => file.url)).catch((cleanupError) => {
          console.error("Uncommitted review media cleanup failed:", cleanupError.message);
        });
      }
    });
    next();
  });
};

export const deleteReviewImages = async (images = []) => {
  await deleteGridFsMediaMany(images);
  await Promise.all(
    [...new Set(images.filter((image) => typeof image === "string" && image.startsWith("/uploads/reviews/")))]
      .map((image) => fs.unlink(path.join(uploadsRoot, path.basename(image))).catch(() => undefined))
  );
};
