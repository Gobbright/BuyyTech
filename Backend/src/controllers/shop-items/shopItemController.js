import asyncHandler from "../../middleware/asyncHandler.js";
import ShopItem from "../../models/shop-items/ShopItem.js";
import { findProductById } from "../products/productController.js";

const allowedTypes = new Set(["cart", "wishlist", "favorite"]);
const badRequest = (message) => Object.assign(new Error(message), { statusCode: 400 });
const getUserId = (req) => req.user._id;

const validateType = (type) => {
  if (!allowedTypes.has(type)) throw badRequest("Invalid shop item type.");
  return type;
};

const safeShopItem = async (rawItem, type) => {
  const identifier = rawItem?.productId || rawItem?.id || rawItem?.slug;
  const product = identifier ? await findProductById(identifier, { status: 1 }) : null;
  if (!product) throw badRequest("Product not found or unavailable.");

  const availableSizes = String(product.size || "M").split(",").map((value) => value.trim()).filter(Boolean);
  const requestedSize = String(rawItem.size || availableSizes[0] || "M").trim();
  const selectedSize = availableSizes.includes(requestedSize) ? requestedSize : availableSizes[0] || "M";
  const sizeQuantities = Array.isArray(product.sizeQuantities)
    ? product.sizeQuantities
        .map((entry) => ({
          size: String(entry.size || "").trim(),
          quantity: Math.max(0, Number(entry.quantity || 0)),
        }))
        .filter((entry) => entry.size)
    : [];
  const selectedSizeStock = sizeQuantities.length
    ? Number(sizeQuantities.find((entry) => entry.size === selectedSize)?.quantity || 0)
    : Number(product.stock || 0);
  const quantity = type === "cart"
    ? Math.max(1, Math.min(Number.parseInt(rawItem.quantity, 10) || 1, 10, Math.max(1, selectedSizeStock)))
    : 1;

  return {
    id: product._id.toString(),
    productId: product._id.toString(),
    slug: product._id.toString(),
    name: product.name,
    category: product.category,
    subcategory: product.subcategory || "",
    image: product.image || product.images?.[0] || "",
    price: Number(product.price || 0),
    oldPrice: Number(product.originalPrice || product.price || 0),
    quantity,
    size: selectedSize,
    availableSizes,
    sizeQuantities,
    stock: Number(product.stock || 0),
    color: "Default",
    productCode: product.productCode || "",
  };
};

export const getShopItems = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const type = validateType(req.params.type);
  const items = await ShopItem.find({ userId, type }).sort({ updatedAt: -1 }).lean();
  const hydratedItems = [];
  for (const row of items) {
    try {
      hydratedItems.push(await safeShopItem(row.item, type));
    } catch {
      // Products removed from the active catalogue are omitted from cart/wishlist results.
    }
  }
  res.json({ success: true, data: hydratedItems });
});

export const upsertShopItem = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const type = validateType(req.params.type);
  const item = await safeShopItem(req.body.item, type);
  const row = await ShopItem.findOneAndUpdate(
    { userId, type, slug: item.slug },
    { userId, type, slug: item.slug, item },
    { new: true, runValidators: true, upsert: true }
  );
  res.json({ success: true, data: row.item });
});

export const replaceShopItems = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const type = validateType(req.params.type);
  const rawItems = Array.isArray(req.body.items) ? req.body.items.slice(0, 100) : [];
  const safeItems = await Promise.all(rawItems.map((item) => safeShopItem(item, type)));
  const items = [...new Map(safeItems.map((item) => [item.slug, item])).values()];

  await ShopItem.deleteMany({ userId, type });
  if (items.length) {
    await ShopItem.insertMany(items.map((item) => ({ userId, type, slug: item.slug, item })));
  }
  res.json({ success: true, data: items });
});

export const deleteShopItem = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const type = validateType(req.params.type);
  await ShopItem.deleteOne({ userId, type, slug: String(req.params.slug) });
  res.json({ success: true, data: req.params.slug });
});
