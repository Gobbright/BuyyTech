import multer from "multer";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  deleteGridFsMedia,
  MAX_IMAGE_SIZE,
  storeValidatedImages,
} from "./gridFsMedia.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 1,
    fileSize: MAX_IMAGE_SIZE,
    fields: 20,
    fieldSize: 256 * 1024,
    parts: 24,
  },
  fileFilter(_req, file, callback) {
    if (file.fieldname !== "image" || !ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      callback(new Error("Offer image must be JPG, PNG, WEBP or GIF."));
      return;
    }
    callback(null, true);
  },
}).single("image");

export const uploadMarketingImage = (req, res, next) => {
  upload(req, res, async (error) => {
    if (error) {
      res.status(400);
      next(error);
      return;
    }

    if (!req.file) {
      next();
      return;
    }

    let stored;
    try {
      [stored] = await storeValidatedImages([req.file], {
        kind: "offer",
        uploaderType: "admin",
        uploadedBy: req.admin?._id ? String(req.admin._id) : undefined,
      });
    } catch (uploadError) {
      res.status(uploadError.statusCode || 400);
      next(uploadError);
      return;
    }

    let committed = false;
    req.marketingImage = stored.url;
    req.marketingImageName = req.file.originalname || stored.name || "offer-image";
    req.markMarketingImageCommitted = () => {
      committed = true;
    };
    res.once("finish", () => {
      if (!committed && res.statusCode >= 400) {
        deleteGridFsMedia(stored.url).catch((cleanupError) => {
          console.error("Uncommitted offer image cleanup failed:", cleanupError.message);
        });
      }
    });
    next();
  });
};
