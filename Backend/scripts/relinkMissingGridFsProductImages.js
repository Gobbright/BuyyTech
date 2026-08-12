import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import { getAllProductModels } from "../src/models/products/Product.js";
import { ALLOWED_IMAGE_MIME_TYPES, mediaUrlFor } from "../src/utils/uploads/gridFsMedia.js";

const applyChanges = process.argv.includes("--apply");
const expectedProducts = Number(
  process.argv.find((item) => item.startsWith("--expected-products="))?.split("=")[1] || 0
);
const expectedReferences = Number(
  process.argv.find((item) => item.startsWith("--expected-references="))?.split("=")[1] || 0
);
const mediaIdPattern = /^\/api\/media\/([a-f\d]{24})$/i;

const nameFromPath = (value = "") => {
  const name = String(value || "").split(/[\\/]/).pop() || "";
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
};

const imageNamesFor = (product, images) => {
  const storedNames = product.imageNames?.length
    ? product.imageNames
    : [product.imageName].filter(Boolean);
  return images.map((image, index) => String(storedNames[index] || nameFromPath(image)).trim());
};

const validFileIds = async (database, files) => {
  const ids = files.map((file) => file._id);
  const chunkCounts = ids.length
    ? await database.collection("media.chunks").aggregate([
        { $match: { files_id: { $in: ids } } },
        { $group: { _id: "$files_id", count: { $sum: 1 } } },
      ]).toArray()
    : [];
  const counts = new Map(chunkCounts.map((row) => [String(row._id), Number(row.count || 0)]));
  return new Set(files.filter((file) => {
    const expected = Math.ceil(Number(file.length || 0) / Number(file.chunkSize || 255 * 1024));
    return expected > 0 && counts.get(String(file._id)) === expected;
  }).map((file) => String(file._id)));
};

const run = async () => {
  await connectDB();
  const database = mongoose.connection.db;
  const files = await database.collection("media.files")
    .find({ contentType: { $in: [...ALLOWED_IMAGE_MIME_TYPES] } })
    .sort({ uploadDate: -1 })
    .toArray();
  const completeFileIds = await validFileIds(database, files);
  const filesById = new Map(files.map((file) => [String(file._id), file]));
  const filesByName = new Map();

  for (const file of files) {
    if (!completeFileIds.has(String(file._id))) continue;
    const name = String(file.metadata?.originalName || file.filename || "").trim();
    if (!name) continue;
    const entries = filesByName.get(name) || [];
    entries.push(file);
    filesByName.set(name, entries);
  }

  const repairs = [];
  const unresolved = [];
  for (const { model } of getAllProductModels()) {
    for await (const product of model.find({ images: { $exists: true, $ne: [] } }).cursor()) {
      const oldImages = [...(product.images || [])].map(String);
      const names = imageNamesFor(product, oldImages);
      const usedCandidates = new Set();
      let repairedReferences = 0;
      const nextImages = oldImages.map((image, index) => {
        const match = image.match(mediaIdPattern);
        if (match && filesById.has(match[1])) return image;

        const candidates = (filesByName.get(names[index]) || [])
          .filter((file) => !usedCandidates.has(String(file._id)));
        const candidate = candidates[0];
        if (!candidate) {
          unresolved.push({
            productCode: product.productCode,
            collection: model.collection.name,
            index,
            image,
            imageName: names[index],
          });
          return image;
        }

        usedCandidates.add(String(candidate._id));
        repairedReferences += 1;
        return mediaUrlFor(candidate._id);
      });

      if (!repairedReferences) continue;
      repairs.push({
        model,
        product,
        oldImages,
        nextImages,
        repairedReferences,
        names,
      });
    }
  }

  const referenceCount = repairs.reduce((total, item) => total + item.repairedReferences, 0);
  console.log(JSON.stringify({
    mode: applyChanges ? "apply" : "dry-run",
    database: database.databaseName,
    products: repairs.length,
    references: referenceCount,
    unresolved,
    repairs: repairs.map(({ model, product, oldImages, nextImages, repairedReferences }) => ({
      collection: model.collection.name,
      productId: String(product._id),
      productCode: product.productCode,
      repairedReferences,
      oldImages,
      nextImages,
    })),
  }, null, 2));

  if (!applyChanges) return;
  if (repairs.length !== expectedProducts || referenceCount !== expectedReferences) {
    throw new Error(
      `Repair plan changed: found ${repairs.length} products/${referenceCount} references; `
      + `expected ${expectedProducts}/${expectedReferences}. Nothing was updated.`
    );
  }

  const backupDirectory = path.resolve("backups");
  const backupFile = path.join(
    backupDirectory,
    `gridfs-product-reference-repair-${new Date().toISOString().replace(/[:.]/g, "-")}.json`
  );
  await mkdir(backupDirectory, { recursive: true });
  await writeFile(backupFile, JSON.stringify(repairs.map(({ model, product }) => ({
    collection: model.collection.name,
    document: product.toObject(),
  })), null, 2), "utf8");

  for (const { model, product, oldImages, nextImages, names } of repairs) {
    const result = await model.updateOne(
      { _id: product._id, images: oldImages },
      { $set: {
        image: nextImages[0] || "",
        imageName: names[0] || "",
        images: nextImages,
        imageNames: names,
      } }
    );
    if (result.modifiedCount !== 1) {
      throw new Error(`Product ${product.productCode || product._id} changed during repair; stopped.`);
    }
  }
  console.log(`Repaired ${referenceCount} GridFS reference(s) across ${repairs.length} product(s). Backup: ${backupFile}`);
};

run()
  .catch((error) => {
    console.error("GridFS product reference repair failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
