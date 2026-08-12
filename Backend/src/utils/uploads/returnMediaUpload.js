import multer from "multer";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  deleteGridFsMediaMany,
  MAX_IMAGE_SIZE,
  MAX_VIDEO_SIZE,
  storeValidatedImages,
  storeValidatedMediaFile,
} from "./gridFsMedia.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 2,
    fileSize: MAX_VIDEO_SIZE,
    fields: 12,
    fieldSize: 256 * 1024,
    parts: 16,
  },
  fileFilter(_req, file, callback) {
    const isImage = file.fieldname === "image" && ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype);
    const isVideo = file.fieldname === "video" && ALLOWED_VIDEO_MIME_TYPES.has(file.mimetype);
    if (!isImage && !isVideo) {
      callback(new Error("Upload one JPG/PNG/WEBP/GIF image and one MP4/WEBM/MOV video."));
      return;
    }
    callback(null, true);
  },
}).fields([
  { name: "image", maxCount: 1 },
  { name: "video", maxCount: 1 },
]);

export const uploadReturnMedia = (req, res, next) => {
  upload(req, res, async (error) => {
    if (error) {
      res.status(400);
      next(error);
      return;
    }

    const image = req.files?.image?.[0];
    const video = req.files?.video?.[0];
    let storedImage = null;
    let storedVideo = null;

    try {
      if (image) {
        if (image.size > MAX_IMAGE_SIZE) {
          throw Object.assign(new Error("The return image must be 5 MB or smaller."), { statusCode: 400 });
        }
        [storedImage] = await storeValidatedImages([image], {
          kind: "return-evidence-image",
          uploaderType: "customer",
          uploadedBy: req.user?._id ? String(req.user._id) : undefined,
          orderId: req.params.id,
        });
      }
      if (video) {
        storedVideo = await storeValidatedMediaFile(video, "video", {
          kind: "return-evidence-video",
          uploaderType: "customer",
          uploadedBy: req.user?._id ? String(req.user._id) : undefined,
          orderId: req.params.id,
        });
      }
    } catch (uploadError) {
      await deleteGridFsMediaMany([storedImage?.url, storedVideo?.url]);
      res.status(uploadError.statusCode || 400);
      next(uploadError);
      return;
    }

    let committed = false;
    req.returnMedia = {
      image: storedImage?.url || "",
      imageName: storedImage?.originalName || "",
      video: storedVideo?.url || "",
      videoName: storedVideo?.originalName || "",
    };
    req.markReturnMediaCommitted = () => {
      committed = true;
    };
    res.once("finish", () => {
      if (!committed && res.statusCode >= 400) {
        deleteGridFsMediaMany([storedImage?.url, storedVideo?.url]).catch((cleanupError) => {
          console.error("Uncommitted return media cleanup failed:", cleanupError.message);
        });
      }
    });
    next();
  });
};
