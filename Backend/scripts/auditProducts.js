import "dotenv/config";
import mongoose from "mongoose";
import { getAllProductModels, LegacyProduct } from "../src/models/products/Product.js";

const mongoUri =
  process.env.PRODUCT_AUDIT_MONGO_URI ||
  process.env.LIVE_MONGO_URI ||
  process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("MONGO_URI is not configured.");
}

const rows = [];

try {
  await mongoose.connect(mongoUri);

  for (const { model } of getAllProductModels()) {
    const products = await model
      .find()
      .select("productCode name category status isActive createdAt")
      .sort({ category: 1, productCode: 1 })
      .lean();

    products.forEach((product) => {
      rows.push({ ...product, collection: model.collection.name });
    });
  }

  const legacyCount = await LegacyProduct.countDocuments();
  const databases = process.argv.includes("--databases")
    ? (await mongoose.connection.db.admin().listDatabases()).databases.map(({ name, sizeOnDisk }) => ({
        name,
        sizeOnDisk,
      }))
    : undefined;
  const prefixes = {};
  const byCollection = {};

  rows.forEach((product) => {
    const prefix = String(product.productCode || "OTHER").split("-")[0] || "OTHER";
    prefixes[prefix] = (prefixes[prefix] || 0) + 1;
    byCollection[product.collection] = (byCollection[product.collection] || 0) + 1;
  });

  console.log(
    JSON.stringify(
      {
        database: mongoose.connection.name,
        host: mongoose.connection.host,
        isLocal: /localhost|127\.0\.0\.1|::1/i.test(mongoose.connection.host),
        total: rows.length,
        active: rows.filter((product) => Number(product.status) === 1 || product.isActive === true).length,
        prefixes,
        byCollection,
        legacyCount,
        databases,
        products: process.argv.includes("--list")
          ? rows.map(({ _id, productCode, name, category, status, isActive, collection, createdAt }) => ({
              id: String(_id),
              productCode,
              name,
              category,
              status,
              isActive,
              collection,
              createdAt,
            }))
          : undefined,
      },
      null,
      2
    )
  );
} finally {
  await mongoose.disconnect();
}
