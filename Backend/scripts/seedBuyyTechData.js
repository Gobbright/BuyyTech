import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import Category from "../src/models/categories/Category.js";
import {
  LegacyProduct,
  getAllProductModels,
  getProductModelByCategory,
} from "../src/models/products/Product.js";

const categories = [
  {
    name: "Mobiles",
    categoryCode: "CAT-001",
    subcategories: ["Smartphones", "Tablets", "Power Banks", "Mobile Accessories"],
  },
  {
    name: "Laptops",
    categoryCode: "CAT-002",
    subcategories: ["Business Laptops", "Gaming Laptops", "Student Laptops", "Laptop Accessories"],
  },
  {
    name: "Audio",
    categoryCode: "CAT-003",
    subcategories: ["Headphones", "Earbuds", "Speakers", "Soundbars"],
  },
  {
    name: "Accessories",
    categoryCode: "CAT-004",
    subcategories: ["Chargers", "Cables", "Mouse", "Adapters"],
  },
];

const products = [
  ["Mobiles", "Nova X5 Smartphone", "Smartphones", 24999, 29999, "128GB", 48],
  ["Mobiles", "Nova X5 Pro Smartphone", "Smartphones", 32999, 37999, "256GB", 32],
  ["Mobiles", "TabGo 10 Tablet", "Tablets", 18999, 22999, "64GB", 24],
  ["Mobiles", "ChargeMax 20000mAh Power Bank", "Power Banks", 1799, 2499, "20000mAh", 120],
  ["Laptops", "AeroBook Pro 14", "Business Laptops", 68990, 74990, "16GB / 512GB", 18],
  ["Laptops", "AeroBook Air 13", "Student Laptops", 46990, 52990, "8GB / 512GB", 22],
  ["Laptops", "GameForge RTX 15", "Gaming Laptops", 92990, 104990, "16GB / 1TB", 10],
  ["Laptops", "SwiftStore Portable SSD", "Laptop Accessories", 5999, 7999, "1TB", 56],
  ["Audio", "Pulse Noise-Cancel Headset", "Headphones", 5499, 7999, "Wireless", 64],
  ["Audio", "AirBeat True Wireless Earbuds", "Earbuds", 2999, 4499, "Bluetooth", 80],
  ["Audio", "BoomBox Mini Speaker", "Speakers", 2499, 3499, "Portable", 42],
  ["Audio", "CinemaBar 120W Soundbar", "Soundbars", 8999, 11999, "120W", 16],
  ["Accessories", "ChargeDock Wireless Stand", "Chargers", 1799, 2499, "15W", 72],
  ["Accessories", "TurboCharge 65W Adapter", "Chargers", 1999, 2799, "65W", 68],
  ["Accessories", "FlexiCable Type-C", "Cables", 399, 699, "1.5m", 160],
  ["Accessories", "ClickPro Wireless Mouse", "Mouse", 899, 1299, "Wireless", 90],
];

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const imageFor = (category, subcategory, name) =>
  `https://tse1.mm.bing.net/th?q=${encodeURIComponent(`${name} ${subcategory} ${category} product white background`)}&w=900&h=1200&c=7&rs=1&p=0`;

const productDoc = ([category, name, subcategory, price, originalPrice, size, stock], index) => {
  const productCode = `BT-${String(index + 1).padStart(4, "0")}`;
  const discount = Math.max(0, Math.round(((originalPrice - price) / originalPrice) * 100));

  return {
    name,
    productCode,
    slug: `${slugify(name)}-${productCode.toLowerCase()}`,
    category,
    subcategory,
    price,
    originalPrice,
    stock,
    tax: 18,
    size,
    sizeQuantities: [{ size, quantity: stock }],
    discount,
    hsn: "8517",
    stockStatus: stock <= 12 ? "Low Stock" : "Active",
    status: 1,
    image: imageFor(category, subcategory, name),
    altText: `${name} at BuyyTech`,
    metaTitle: `${name} | BuyyTech`,
    metaKeywords: `${name}, ${subcategory}, ${category}, BuyyTech`,
    description: `${name} from the BuyyTech electronics catalog. Fresh demo item for ecommerce testing.`,
    isActive: true,
  };
};

const resetCollection = async (collectionName) => {
  try {
    await mongoose.connection.db.collection(collectionName).deleteMany({});
  } catch (error) {
    if (error.codeName !== "NamespaceNotFound") throw error;
  }
};

const seedBuyyTechData = async () => {
  await connectDB();

  await Promise.all([
    Category.deleteMany({}),
    LegacyProduct.deleteMany({}),
    ...getAllProductModels().map(({ model }) => model.deleteMany({})),
    resetCollection("dailydealproduct"),
  ]);

  await Category.insertMany(
    categories.map((category, categoryIndex) => ({
      ...category,
      status: 1,
      isActive: true,
      subcategories: category.subcategories.map((subcategory, subcategoryIndex) => ({
        subcategoryCode: `SUB-${String(subcategoryIndex + 1).padStart(3, "0")}`,
        name: subcategory,
        status: 1,
      })),
      categoryCode: `CAT-${String(categoryIndex + 1).padStart(3, "0")}`,
    }))
  );

  const groupedProducts = products.reduce((groups, product, index) => {
    const category = product[0];
    groups[category] = groups[category] || [];
    groups[category].push(productDoc(product, index));
    return groups;
  }, {});

  for (const [category, items] of Object.entries(groupedProducts)) {
    const Product = getProductModelByCategory(category);
    await Product.insertMany(items);
  }

  console.log(`Seeded ${categories.length} categories and ${products.length} products into ${mongoose.connection.name}.`);
  await mongoose.disconnect();
};

seedBuyyTechData().catch(async (error) => {
  console.error("BuyyTech seed failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
