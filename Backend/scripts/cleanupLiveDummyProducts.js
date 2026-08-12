import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import { getAllProductModels } from "../src/models/products/Product.js";

const liveMongoUri = process.env.LIVE_MONGO_URI;
const shouldExecute = process.argv.includes("--execute");
const expectedArgument = process.argv.find((argument) => argument.startsWith("--expected="));
const expectedCount = Number(expectedArgument?.split("=")[1] || 0);

if (!liveMongoUri) {
  throw new Error("LIVE_MONGO_URI is required. Do not place the production URI in source code.");
}

if (/localhost|127\.0\.0\.1|::1/i.test(liveMongoUri)) {
  throw new Error("Refusing to run against a local MongoDB URI.");
}

if (shouldExecute && (!Number.isInteger(expectedCount) || expectedCount <= 0)) {
  throw new Error("Execution requires a positive --expected=<count> safeguard.");
}

const dummyFilter = { productCode: /^DEF-/ };
const matches = [];

try {
  await mongoose.connect(liveMongoUri);

  for (const { model } of getAllProductModels()) {
    const products = await model
      .find(dummyFilter)
      .sort({ productCode: 1 })
      .lean();

    products.forEach((product) => {
      matches.push({ ...product, collection: model.collection.name });
    });
  }

  console.log(
    JSON.stringify(
      {
        mode: shouldExecute ? "execute" : "dry-run",
        database: mongoose.connection.name,
        host: mongoose.connection.host,
        matched: matches.length,
        protectedNonDummyProducts: await Promise.all(
          getAllProductModels().map(async ({ model }) => model.countDocuments({ productCode: { $not: /^DEF-/ } }))
        ).then((counts) => counts.reduce((total, count) => total + count, 0)),
        dummyProducts: matches.map(({ productCode, name, category, collection }) => ({
          productCode,
          name,
          category,
          collection,
        })),
      },
      null,
      2
    )
  );

  if (!shouldExecute) {
    console.log("Dry run only. No products were deleted.");
  } else {
    if (matches.length !== expectedCount) {
      throw new Error(`Matched ${matches.length} dummy products; expected ${expectedCount}. Nothing was deleted.`);
    }

    const backupDirectory = path.resolve("backups");
    const backupFile = path.join(
      backupDirectory,
      `live-def-products-${new Date().toISOString().replace(/[:.]/g, "-")}.json`
    );
    await mkdir(backupDirectory, { recursive: true });
    await writeFile(backupFile, JSON.stringify(matches, null, 2), "utf8");
    console.log(`Backup saved: ${backupFile}`);

    const results = await Promise.all(
      getAllProductModels().map(({ model }) => model.deleteMany(dummyFilter))
    );
    const deletedCount = results.reduce((total, result) => total + result.deletedCount, 0);

    if (deletedCount !== expectedCount) {
      throw new Error(`Deletion count mismatch: deleted ${deletedCount}, expected ${expectedCount}.`);
    }

    console.log(`Deleted ${deletedCount} DEF-* dummy products. Non-dummy products were untouched.`);
  }
} finally {
  await mongoose.disconnect();
}
