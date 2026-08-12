import crypto from "crypto";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import mongoose from "mongoose";
import { fileTypeFromBuffer, fileTypeFromFile } from "file-type";

export const GRIDFS_BUCKET_NAME = "media";
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
export const MAX_PDF_SIZE = 10 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
export const ALLOWED_VIDEO_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);
export const ALLOWED_PDF_MIME_TYPES = new Set(["application/pdf"]);
export const ALLOWED_MEDIA_MIME_TYPES = new Set([
  ...ALLOWED_IMAGE_MIME_TYPES,
  ...ALLOWED_VIDEO_MIME_TYPES,
  ...ALLOWED_PDF_MIME_TYPES,
]);

const extensionByMime = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "application/pdf": "pdf",
};

const normalizeMime = (value = "") =>
  String(value).toLowerCase() === "image/jpg" ? "image/jpeg" : String(value).toLowerCase();

const safeOriginalName = (value = "image") =>
  String(value || "image")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\\/]/g, "-")
    .trim()
    .slice(0, 180) || "image";

export const mediaUrlFor = (id) => `/api/media/${id}`;

export const gridFsIdFromUrl = (value = "") => {
  const match = String(value).match(/^\/api\/media\/([a-f\d]{24})$/i);
  return match && mongoose.isValidObjectId(match[1]) ? new mongoose.Types.ObjectId(match[1]) : null;
};

export const getMediaBucket = () => {
  if (!mongoose.connection.db) throw new Error("MongoDB is not connected.");
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: GRIDFS_BUCKET_NAME });
};

export const validateImageFile = async (file) => {
  if (!file?.buffer?.length) {
    throw Object.assign(new Error("An uploaded image is empty."), { statusCode: 400 });
  }
  if (file.buffer.length > MAX_IMAGE_SIZE) {
    throw Object.assign(new Error("Every image must be 5 MB or smaller."), { statusCode: 400 });
  }

  const detected = await fileTypeFromBuffer(file.buffer);
  const declaredMime = normalizeMime(file.mimetype);
  if (!detected || !ALLOWED_IMAGE_MIME_TYPES.has(detected.mime)) {
    throw Object.assign(new Error("Uploaded content is not a valid JPG, PNG, WEBP or GIF image."), {
      statusCode: 400,
    });
  }
  if (declaredMime && detected.mime !== declaredMime) {
    throw Object.assign(new Error("The uploaded image type does not match its file content."), {
      statusCode: 400,
    });
  }

  return { mimeType: detected.mime, extension: extensionByMime[detected.mime] };
};

const validationOptions = {
  image: { allowed: ALLOWED_IMAGE_MIME_TYPES, maxSize: MAX_IMAGE_SIZE, label: "image" },
  video: { allowed: ALLOWED_VIDEO_MIME_TYPES, maxSize: MAX_VIDEO_SIZE, label: "video" },
  pdf: { allowed: ALLOWED_PDF_MIME_TYPES, maxSize: MAX_PDF_SIZE, label: "PDF" },
};

export const validateMediaFile = async (file, kind) => {
  const options = validationOptions[kind];
  if (!options) throw Object.assign(new Error("Unsupported media kind."), { statusCode: 400 });
  if (!file?.buffer?.length) {
    throw Object.assign(new Error(`The uploaded ${options.label} is empty.`), { statusCode: 400 });
  }
  if (file.buffer.length > options.maxSize) {
    const maxMb = Math.round(options.maxSize / (1024 * 1024));
    throw Object.assign(new Error(`The ${options.label} must be ${maxMb} MB or smaller.`), { statusCode: 400 });
  }

  const detected = await fileTypeFromBuffer(file.buffer);
  const declaredMime = normalizeMime(file.mimetype);
  if (!detected || !options.allowed.has(detected.mime)) {
    throw Object.assign(new Error(`Uploaded content is not a valid ${options.label} file.`), { statusCode: 400 });
  }
  if (declaredMime && detected.mime !== declaredMime) {
    throw Object.assign(new Error(`The uploaded ${options.label} type does not match its file content.`), {
      statusCode: 400,
    });
  }
  return { mimeType: detected.mime, extension: extensionByMime[detected.mime] };
};

const uploadOne = (file, validation, metadata = {}) =>
  new Promise((resolve, reject) => {
    const bucket = getMediaBucket();
    const originalName = safeOriginalName(file.originalname);
    const fileId = new mongoose.mongo.ObjectId();
    // GridFS supports duplicate filenames, so keep the uploaded filename exactly
    // (after path/control-character sanitising). The ObjectId remains the unique key.
    const filename = originalName;
    const uploadStream = bucket.openUploadStream(filename, {
      id: fileId,
      contentType: validation.mimeType,
      metadata: {
        ...metadata,
        originalName,
        validatedMimeType: validation.mimeType,
      },
    });

    uploadStream.once("error", reject);
    uploadStream.once("finish", () => {
      resolve({
        id: fileId,
        url: mediaUrlFor(fileId),
        originalName,
        contentType: validation.mimeType,
      });
    });
    Readable.from(file.buffer).pipe(uploadStream);
  });

export const storeValidatedLocalImage = async (filePath, metadata = {}) => {
  const fileStats = await stat(filePath);
  if (!fileStats.isFile() || fileStats.size < 1 || fileStats.size > MAX_IMAGE_SIZE) {
    throw Object.assign(new Error("Legacy image must be a non-empty file no larger than 5 MB."), {
      statusCode: 400,
    });
  }

  const detected = await fileTypeFromFile(filePath);
  if (!detected || !ALLOWED_IMAGE_MIME_TYPES.has(detected.mime)) {
    throw Object.assign(new Error("Legacy file is not a valid JPG, PNG, WEBP or GIF image."), {
      statusCode: 400,
    });
  }

  return new Promise((resolve, reject) => {
    const originalName = safeOriginalName(path.basename(filePath));
    const filename = `${Date.now()}-${crypto.randomUUID()}.${extensionByMime[detected.mime]}`;
    const fileId = new mongoose.mongo.ObjectId();
    const uploadStream = getMediaBucket().openUploadStream(filename, {
      id: fileId,
      contentType: detected.mime,
      metadata: { ...metadata, originalName, validatedMimeType: detected.mime },
    });
    const source = createReadStream(filePath);

    source.once("error", reject);
    uploadStream.once("error", reject);
    uploadStream.once("finish", () => {
      resolve({
        id: fileId,
        url: mediaUrlFor(fileId),
        originalName,
        contentType: detected.mime,
      });
    });
    source.pipe(uploadStream);
  });
};

export const storeValidatedImages = async (files = [], metadata = {}) => {
  const validations = await Promise.all(files.map(validateImageFile));
  const stored = [];

  try {
    for (let index = 0; index < files.length; index += 1) {
      stored.push(await uploadOne(files[index], validations[index], metadata));
    }
    return stored;
  } catch (error) {
    await Promise.allSettled(stored.map((item) => deleteGridFsMedia(item.url)));
    throw error;
  }
};

export const storeValidatedMediaFile = async (file, kind, metadata = {}) => {
  const validation = await validateMediaFile(file, kind);
  return uploadOne(file, validation, { ...metadata, mediaKind: kind });
};

export const isMissingGridFsFileError = (error) =>
  error?.code === "ENOENT" || /File\s*not\s*found/i.test(error?.message || "");

export const deleteGridFsMedia = async (value = "") => {
  const id = gridFsIdFromUrl(value);
  if (!id || !mongoose.connection.db) return false;

  try {
    await getMediaBucket().delete(id);
    return true;
  } catch (error) {
    if (isMissingGridFsFileError(error)) return false;
    throw error;
  }
};

export const deleteGridFsMediaMany = async (values = []) => {
  const uniqueValues = [...new Set(values.filter(Boolean))];
  await Promise.all(uniqueValues.map(deleteGridFsMedia));
};
