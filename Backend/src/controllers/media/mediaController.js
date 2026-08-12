import mongoose from "mongoose";
import asyncHandler from "../../middleware/asyncHandler.js";
import { ALLOWED_MEDIA_MIME_TYPES, getMediaBucket } from "../../utils/uploads/gridFsMedia.js";

const parseRange = (rangeHeader, length) => {
  const match = String(rangeHeader || "").match(/^bytes=(\d*)-(\d*)$/);
  if (!match) return null;

  let start = match[1] ? Number(match[1]) : null;
  let end = match[2] ? Number(match[2]) : null;
  if (start === null && end !== null) {
    start = Math.max(length - end, 0);
    end = length - 1;
  } else {
    start ??= 0;
    end = end === null ? length - 1 : Math.min(end, length - 1);
  }

  return Number.isSafeInteger(start) && Number.isSafeInteger(end) && start >= 0 && start <= end && start < length
    ? { start, end }
    : null;
};

export const streamMedia = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404);
    throw new Error("Media not found");
  }

  const id = new mongoose.Types.ObjectId(req.params.id);
  const bucket = getMediaBucket();
  const file = await bucket.find({ _id: id }).limit(1).next();
  if (!file || !ALLOWED_MEDIA_MIME_TYPES.has(file.contentType)) {
    res.status(404);
    throw new Error("Media not found");
  }

  const range = req.headers.range ? parseRange(req.headers.range, file.length) : null;
  if (req.headers.range && !range) {
    res.set("Content-Range", `bytes */${file.length}`);
    res.status(416).end();
    return;
  }

  const etag = `"${file._id}-${file.length}"`;
  res.set({
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=2592000, immutable",
    "Content-Type": file.contentType,
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
    ETag: etag,
    "Last-Modified": new Date(file.uploadDate).toUTCString(),
  });

  if (!range && req.headers["if-none-match"] === etag) {
    res.status(304).end();
    return;
  }

  const options = range ? { start: range.start, end: range.end + 1 } : undefined;
  if (range) {
    res.status(206);
    res.set({
      "Content-Length": String(range.end - range.start + 1),
      "Content-Range": `bytes ${range.start}-${range.end}/${file.length}`,
    });
  } else {
    res.set("Content-Length", String(file.length));
  }

  if (req.method === "HEAD") {
    res.end();
    return;
  }

  const downloadStream = bucket.openDownloadStream(id, options);
  downloadStream.once("error", (error) => {
    if (!res.headersSent) res.status(404).json({ success: false, message: "Media not found" });
    else res.destroy(error);
  });
  req.once("aborted", () => downloadStream.destroy());
  downloadStream.pipe(res);
});
