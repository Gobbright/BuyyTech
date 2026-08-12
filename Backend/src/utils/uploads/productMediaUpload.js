import multer from "multer";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_PDF_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  deleteGridFsMediaMany,
  MAX_IMAGE_SIZE,
  MAX_PDF_SIZE,
  MAX_VIDEO_SIZE,
  storeValidatedImages,
  storeValidatedMediaFile,
} from "./gridFsMedia.js";

export const MIN_PRODUCT_IMAGES = 2;
export const MAX_PRODUCT_IMAGES = 5;
export const MAX_PRODUCT_IMAGE_SIZE = MAX_IMAGE_SIZE;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_PRODUCT_IMAGES + 2,
    fileSize: MAX_VIDEO_SIZE,
    fields: 40,
    fieldSize: 1024 * 1024,
    parts: 50,
  },
  fileFilter(req, file, callback) {
    const isImage = file.fieldname === "images" && ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype);
    const isVideo = file.fieldname === "video" && ALLOWED_VIDEO_MIME_TYPES.has(file.mimetype);
    const isPdf = file.fieldname === "pdf" && ALLOWED_PDF_MIME_TYPES.has(file.mimetype);
    if (!isImage && !isVideo && !isPdf) {
      callback(new Error("Only product images, MP4/WEBM/MOV video, and PDF files are allowed."));
      return;
    }
    callback(null, true);
  },
}).fields([
  { name: "images", maxCount: MAX_PRODUCT_IMAGES },
  { name: "video", maxCount: 1 },
  { name: "pdf", maxCount: 1 },
]);

export const uploadProductMedia = (req, res, next) => {
  upload(req, res, async (error) => {
    const images = req.files?.images || [];
    const video = req.files?.video?.[0];
    const pdf = req.files?.pdf?.[0];

    if (error) {
      res.status(400);
      next(error);
      return;
    }

    let storedImages = [];
    let storedVideo = null;
    let storedPdf = null;
    try {
      storedImages = await storeValidatedImages(images, {
        kind: "product-image",
        uploaderType: "admin",
        uploadedBy: req.admin?._id ? String(req.admin._id) : undefined,
      });
      if (video) {
        if (video.size > MAX_VIDEO_SIZE) throw Object.assign(new Error("The video must be 50 MB or smaller."), { statusCode: 400 });
        storedVideo = await storeValidatedMediaFile(video, "video", {
          kind: "product-video",
          uploaderType: "admin",
          uploadedBy: req.admin?._id ? String(req.admin._id) : undefined,
        });
      }
      if (pdf) {
        if (pdf.size > MAX_PDF_SIZE) throw Object.assign(new Error("The PDF must be 10 MB or smaller."), { statusCode: 400 });
        storedPdf = await storeValidatedMediaFile(pdf, "pdf", {
          kind: "product-pdf",
          uploaderType: "admin",
          uploadedBy: req.admin?._id ? String(req.admin._id) : undefined,
        });
      }
    } catch (uploadError) {
      await deleteGridFsMediaMany([
        ...storedImages.map((file) => file.url),
        storedVideo?.url,
        storedPdf?.url,
      ]);
      res.status(uploadError.statusCode || 400);
      next(uploadError);
      return;
    }

    let committed = false;
    req.productMedia = {
      images: storedImages.map((file) => file.url),
      imageNames: storedImages.map((file) => file.originalName),
      video: storedVideo ? { url: storedVideo.url, name: storedVideo.originalName } : null,
      pdf: storedPdf ? { url: storedPdf.url, name: storedPdf.originalName } : null,
    };
    req.markProductMediaCommitted = () => {
      committed = true;
    };
    res.once("finish", () => {
      if (!committed && res.statusCode >= 400) {
        deleteGridFsMediaMany([
          ...storedImages.map((file) => file.url),
          storedVideo?.url,
          storedPdf?.url,
        ]).catch((cleanupError) => {
          console.error("Uncommitted product media cleanup failed:", cleanupError.message);
        });
      }
    });
    next();
  });
};
