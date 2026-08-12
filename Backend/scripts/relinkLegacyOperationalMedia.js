import "dotenv/config";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import Category from "../src/models/categories/Category.js";
import Order from "../src/models/orders/Order.js";
import { getAllProductModels, LegacyProduct } from "../src/models/products/Product.js";
import ShopItem from "../src/models/shop-items/ShopItem.js";

const mongoUri = process.env.LIVE_MONGO_URI || process.env.MONGO_URI;
if (!mongoUri) throw new Error("MONGO_URI is not configured.");

const apply = process.argv.includes("--apply");
const argumentValue = (name) => {
  const prefix = `--${name}=`;
  const argument = process.argv.find((value) => value.startsWith(prefix));
  return argument ? Number(argument.slice(prefix.length)) : null;
};
const expectedRecords = argumentValue("expected-records");
const expectedReferences = argumentValue("expected-references");
const legacyPathPattern = /^\/uploads\//i;
const isGridFsImage = (value) => /^\/api\/media\/[a-f\d]{24}(?:[?#].*)?$/i.test(String(value || ""));

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const backupDirectory = path.resolve(scriptDirectory, "../backups");

try {
  await mongoose.connect(mongoUri);

  const productDocuments = [];
  for (const { model } of getAllProductModels()) {
    productDocuments.push(...await model.find().select("_id image").lean());
  }
  productDocuments.push(...await LegacyProduct.find().select("_id image").lean());
  const productImages = new Map(
    productDocuments
      .filter((product) => isGridFsImage(product.image))
      .map((product) => [String(product._id), product.image]),
  );

  const shopItems = await ShopItem.find({ "item.image": legacyPathPattern }).lean();
  const shopPlans = [];
  const unresolved = [];
  for (const document of shopItems) {
    const productId = String(document.item?.productId || document.item?.id || document.slug || "");
    const image = productImages.get(productId);
    if (!image) {
      unresolved.push({ collection: "shopitems", id: String(document._id), productId });
      continue;
    }
    shopPlans.push({
      id: document._id,
      oldImage: document.item.image,
      newImage: image,
      before: document,
    });
  }

  const orders = await Order.find({ "items.image": legacyPathPattern }).lean();
  const orderPlans = [];
  for (const document of orders) {
    let replacements = 0;
    const items = (document.items || []).map((item, index) => {
      if (!legacyPathPattern.test(String(item.image || ""))) return item;
      const productId = String(item.productId || item.slug || "");
      const image = productImages.get(productId);
      if (!image) {
        unresolved.push({ collection: "orders", id: String(document._id), path: `items[${index}].image`, productId });
        return item;
      }
      replacements += 1;
      return { ...item, image };
    });
    if (replacements) {
      orderPlans.push({
        id: document._id,
        updatedAt: document.updatedAt,
        items,
        replacements,
        before: document,
      });
    }
  }

  const categories = await Category.find({ image: legacyPathPattern, isActive: false }).lean();
  const categoryPlans = categories.map((document) => ({
    id: document._id,
    oldImage: document.image,
    before: document,
  }));

  const recordCount = shopPlans.length + orderPlans.length + categoryPlans.length;
  const referenceCount =
    shopPlans.length +
    orderPlans.reduce((total, plan) => total + plan.replacements, 0) +
    categoryPlans.length;
  const summary = {
    mode: apply ? "apply" : "dry-run",
    database: mongoose.connection.name,
    records: recordCount,
    references: referenceCount,
    shopItems: shopPlans.length,
    orders: orderPlans.length,
    inactiveCategories: categoryPlans.length,
    unresolved,
  };

  if (!apply) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    if (unresolved.length) throw new Error(`Refusing apply: ${unresolved.length} references cannot be mapped.`);
    if (expectedRecords !== recordCount || expectedReferences !== referenceCount) {
      throw new Error(
        `Refusing apply: expected ${expectedRecords}/${expectedReferences}, found ${recordCount}/${referenceCount} records/references.`,
      );
    }

    await fs.mkdir(backupDirectory, { recursive: true });
    const backupPath = path.join(
      backupDirectory,
      `legacy-operational-media-repair-${new Date().toISOString().replace(/[:.]/g, "-")}.json`,
    );
    await fs.writeFile(
      backupPath,
      JSON.stringify({
        createdAt: new Date().toISOString(),
        database: mongoose.connection.name,
        shopItems: shopPlans.map((plan) => plan.before),
        orders: orderPlans.map((plan) => plan.before),
        categories: categoryPlans.map((plan) => plan.before),
      }, null, 2),
    );

    let modifiedRecords = 0;
    for (const plan of shopPlans) {
      const result = await ShopItem.updateOne(
        { _id: plan.id, "item.image": plan.oldImage },
        { $set: { "item.image": plan.newImage } },
      );
      modifiedRecords += result.modifiedCount;
    }
    for (const plan of orderPlans) {
      const result = await Order.updateOne(
        { _id: plan.id, updatedAt: plan.updatedAt },
        { $set: { items: plan.items } },
      );
      modifiedRecords += result.modifiedCount;
    }
    for (const plan of categoryPlans) {
      const result = await Category.updateOne(
        { _id: plan.id, image: plan.oldImage, isActive: false },
        { $set: { image: "", imageName: "" } },
      );
      modifiedRecords += result.modifiedCount;
    }
    if (modifiedRecords !== recordCount) {
      throw new Error(`Only ${modifiedRecords} of ${recordCount} guarded records were updated. Restore from ${backupPath}.`);
    }
    console.log(JSON.stringify({ ...summary, modifiedRecords, backupPath }, null, 2));
  }
} finally {
  await mongoose.disconnect();
}
