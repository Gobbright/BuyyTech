import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  deleteGridFsMedia,
  MAX_IMAGE_SIZE,
  storeValidatedImages,
} from "./gridFsMedia.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, "../../../uploads/categories");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 1,
    fileSize: MAX_IMAGE_SIZE,
    fields: 10,
    fieldSize: 256 * 1024,
    parts: 12,
  },
  fileFilter(req, file, callback) {
    if (file.fieldname !== "image" || !ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      callback(new Error("Only JPG, PNG, WEBP or GIF category images are allowed."));
      return;
    }
    callback(null, true);
  },
}).single("image");

export const deleteCategoryImage = async (imagePath = "") => {
  if (await deleteGridFsMedia(imagePath)) return;
  if (!imagePath || !imagePath.startsWith("/uploads/categories/")) return;

  const filePath = path.join(uploadsRoot, path.basename(imagePath));
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.warn("Category image delete skipped:", error.message);
    }
  }
};

export const uploadCategoryImage = (req, res, next) => {
  upload(req, res, async (error) => {
    const image = req.file;

    if (error) {
      res.status(400);
      next(error);
      return;
    }

    if (!image) {
      next();
      return;
    }

    let stored;
    try {
      [stored] = await storeValidatedImages([image], {
        kind: "category",
        uploaderType: "admin",
        uploadedBy: req.admin?._id ? String(req.admin._id) : undefined,
      });
    } catch (uploadError) {
      res.status(uploadError.statusCode || 400);
      next(uploadError);
      return;
    }

    let committed = false;
    req.categoryImage = stored.url;
    req.markCategoryImageCommitted = () => {
      committed = true;
    };
    res.once("finish", () => {
      if (!committed && res.statusCode >= 400) {
        deleteGridFsMedia(stored.url).catch((cleanupError) => {
          console.error("Uncommitted category media cleanup failed:", cleanupError.message);
        });
      }
    });
    next();
  });
};
