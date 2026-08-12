import {
  getAllProductModels,
  getProductModelByCategory,
  LegacyProduct,
  productCollections,
} from "../models/products/Product.js";
import { defaultProducts } from "../data/defaultProducts.js";
import mongoose from "mongoose";

const makeSlug = (name, code) =>
  `${name || "product"}-${code}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizeProductData = (productData) => {
  if (productData.status === "Active") {
    productData.status = 1;
    productData.stockStatus = "Active";
    productData.isActive = true;
  }

  if (productData.status === "Low Stock") {
    productData.status = 1;
    productData.stockStatus = "Low Stock";
    productData.isActive = true;
  }

  if (productData.status === "Deleted") {
    productData.status = 0;
    productData.isActive = false;
  }

  return productData;
};

export const normalizeProducts = async () => {
  try {
    await mongoose.connection.db.dropCollection("dailydealproduct");
  } catch (error) {
    if (error.codeName !== "NamespaceNotFound") {
      console.warn("dailydealproduct cleanup skipped:", error.message);
    }
  }

  for (const { model: Product } of getAllProductModels()) {
    await Product.collection.updateMany(
      { status: "Active" },
      { $set: { status: 1, stockStatus: "Active", isActive: true } }
    );
    await Product.collection.updateMany(
      { status: "Low Stock" },
      { $set: { status: 1, stockStatus: "Low Stock", isActive: true } }
    );
    await Product.collection.updateMany(
      { status: "Deleted" },
      { $set: { status: 0, isActive: false } }
    );
  }

  const missingCodeGroups = await Promise.all(
    getAllProductModels().map(({ model: Product }) =>
      Product.find({
        $or: [
          { productCode: { $exists: false } },
          { productCode: "" },
          { slug: { $exists: false } },
          { slug: null },
          { slug: "" },
        ],
      }).sort({ createdAt: 1 })
    )
  );
  const products = missingCodeGroups.flat();

  const codedProductGroups = await Promise.all(
    getAllProductModels().map(({ model: Product }) => Product.find({ productCode: /^PRD-/ }).select("productCode"))
  );
  const codedProducts = codedProductGroups.flat();
  let lastNumber = codedProducts.reduce((max, product) => {
    const value = Number(product.productCode?.replace(/\D/g, "") || 0);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);

  for (const product of products) {
    if (!product.productCode) {
      lastNumber += 1;
      product.productCode = `PRD-${String(lastNumber).padStart(3, "0")}`;
    }

    if (!product.slug) {
      product.slug = makeSlug(product.name, product.productCode);
    }

    await product.save();
  }

  const legacyProducts = await LegacyProduct.find();

  for (const legacyProductItem of legacyProducts) {
    if (!productCollections[legacyProductItem.category]) {
      continue;
    }

    const Product = getProductModelByCategory(legacyProductItem.category);
    const exists = await Product.findOne({
      $or: [
        { productCode: legacyProductItem.productCode },
        { slug: legacyProductItem.slug },
      ],
    });

    if (!exists) {
      const productData = normalizeProductData(legacyProductItem.toObject());
      delete productData._id;
      delete productData.__v;
      await Product.create(productData);
    }
  }

  if (process.env.NODE_ENV === "production" || process.env.REMOVE_DEFAULT_PRODUCTS === "true") {
    await Promise.all(
      getAllProductModels().map(({ model: Product }) => Product.deleteMany({ productCode: /^DEF-/ }))
    );
    await LegacyProduct.deleteMany({ productCode: /^DEF-/ });
  }

  if (process.env.SEED_DEFAULT_PRODUCTS === "true") {
    await seedDefaultProducts();
    await updateDefaultProductImages();
  }
};
const makeDefaultProductCode = (category, index) =>
  `DEF-${category.slice(0, 3).toUpperCase()}-${String(index + 1).padStart(3, "0")}`;

const makeDefaultProductSlug = (name, productCode) =>
  `${name}-${productCode}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const makeDefaultProductImageUrl = (category, subcategory, name) =>
  `https://tse1.mm.bing.net/th?q=${encodeURIComponent(
    `${name} ${subcategory} ${category} ecommerce product photo white background`
  )}&w=900&h=1200&c=7&rs=1&p=0`;
const seedDefaultProducts = async () => {
  for (const group of defaultProducts) {
    if (!productCollections[group.category]) {
      continue;
    }

    const Product = getProductModelByCategory(group.category);
    const activeCount = await Product.countDocuments({ category: group.category, status: 1 });

    if (activeCount >= 10) {
      continue;
    }

    const productsToCreate = [];

    for (let index = 0; index < group.products.length && activeCount + productsToCreate.length < 10; index += 1) {
      const [name, subcategory, price, originalPrice, size] = group.products[index];
      const productCode = makeDefaultProductCode(group.category, index);
      const slug = makeDefaultProductSlug(name, productCode);
      const exists = await Product.exists({
        $or: [
          { productCode },
          { slug },
        ],
      });

      if (exists) {
        continue;
      }

      productsToCreate.push({
        name,
        productCode,
        slug,
        category: group.category,
        subcategory,
        price,
        originalPrice,
        stock: 50,
        tax: 5,
        size,
        discount: Math.max(0, Math.round(((originalPrice - price) / originalPrice) * 100)),
        hsn: "6204",
        stockStatus: "Active",
        status: 1,
        image: makeDefaultProductImageUrl(group.category, subcategory, name),
        description: `${name} from the BuyyTech electronics catalog.`,
        isActive: true,
      });
    }

    if (productsToCreate.length) {
      await Product.insertMany(productsToCreate);
    }
  }
};
const updateDefaultProductImages = async () => {
  for (const group of defaultProducts) {
    if (!productCollections[group.category]) {
      continue;
    }

    const Product = getProductModelByCategory(group.category);

    for (let index = 0; index < group.products.length; index += 1) {
      const [name, subcategory] = group.products[index];
      const productCode = makeDefaultProductCode(group.category, index);
      const image = makeDefaultProductImageUrl(group.category, subcategory, name);

      await Product.updateOne(
        { productCode, category: group.category },
        { $set: { image } }
      );
    }
  }
};
