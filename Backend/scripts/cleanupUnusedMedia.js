import "dotenv/config";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { readdir, stat, unlink } from "fs/promises";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import { getMediaBucket } from "../src/utils/uploads/gridFsMedia.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, "../uploads");
const applyCleanup = process.argv.includes("--apply");
const includeRecent = process.argv.includes("--include-recent");
const minimumAgeMs = includeRecent ? 0 : 60 * 60 * 1000;
const ignoredCollections = new Set(["media.files", "media.chunks"]);

const mediaIds = new Set();
const localUrls = new Set();
const mediaPattern = /\/api\/media\/([a-f\d]{24})/gi;
const localPattern = /\/uploads\/[^?#\s"'<>]+/gi;

const collectReferences = (value, seen = new Set()) => {
  if (typeof value === "string") {
    for (const match of value.matchAll(mediaPattern)) mediaIds.add(match[1].toLowerCase());
    for (const match of value.matchAll(localPattern)) localUrls.add(match[0].replace(/\\/g, "/"));
    return;
  }
  if (!value || typeof value !== "object" || value instanceof Date || Buffer.isBuffer(value)) return;
  if (seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) value.forEach((item) => collectReferences(item, seen));
  else Object.values(value).forEach((item) => collectReferences(item, seen));
};

const listFiles = async (directory) => {
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    const nested = await Promise.all(entries.map((entry) => {
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory() ? listFiles(entryPath) : [entryPath];
    }));
    return nested.flat();
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
};

const oldEnough = (date) => minimumAgeMs === 0 || Date.now() - new Date(date).getTime() >= minimumAgeMs;

export const run = async () => {
  await connectDB();
  const database = mongoose.connection.db;
  const collections = (await database.listCollections({}, { nameOnly: true }).toArray())
    .map(({ name }) => name)
    .filter((name) => !name.startsWith("system.") && !ignoredCollections.has(name));

  let documentsScanned = 0;
  for (const collectionName of collections) {
    for await (const document of database.collection(collectionName).find({})) {
      documentsScanned += 1;
      collectReferences(document);
    }
  }

  const bucket = getMediaBucket();
  const gridFsFiles = await bucket.find({}).toArray();
  const orphanedGridFs = gridFsFiles.filter((file) => (
    !mediaIds.has(String(file._id).toLowerCase()) && oldEnough(file.uploadDate)
  ));

  const localFiles = await listFiles(uploadsRoot);
  const orphanedLocal = [];
  for (const filePath of localFiles) {
    const relative = path.relative(uploadsRoot, filePath).split(path.sep).join("/");
    const localUrl = `/uploads/${relative}`;
    const fileStats = await stat(filePath);
    if (!localUrls.has(localUrl) && oldEnough(fileStats.mtime)) orphanedLocal.push({ filePath, localUrl });
  }

  const totalBytes = orphanedGridFs.reduce((sum, file) => sum + Number(file.length || 0), 0)
    + (await Promise.all(orphanedLocal.map(({ filePath }) => stat(filePath)))).reduce((sum, item) => sum + item.size, 0);

  console.log(JSON.stringify({
    mode: applyCleanup ? "apply" : "dry-run",
    recentFilesSkippedForSafety: !includeRecent,
    collectionsScanned: collections.length,
    documentsScanned,
    referencedGridFsFiles: mediaIds.size,
    referencedLocalFiles: localUrls.size,
    orphanedGridFs: orphanedGridFs.map((file) => ({ id: String(file._id), name: file.metadata?.originalName || file.filename, bytes: file.length })),
    orphanedLocal: orphanedLocal.map(({ localUrl }) => localUrl),
    reclaimableBytes: totalBytes,
  }, null, 2));

  if (!applyCleanup) {
    console.log("Dry run only. Re-run with --apply to delete these orphaned files.");
    return;
  }

  for (const file of orphanedGridFs) await bucket.delete(file._id);
  for (const { filePath } of orphanedLocal) await unlink(filePath);
  console.log(`Deleted ${orphanedGridFs.length} GridFS file(s) and ${orphanedLocal.length} local upload file(s).`);
};

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === pathToFileURL(__filename).href) {
  run()
    .catch((error) => {
      console.error("Unused media cleanup failed:", error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await mongoose.disconnect();
    });
}
