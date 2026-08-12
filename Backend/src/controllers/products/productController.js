import asyncHandler from "../../middleware/asyncHandler.js";
import mongoose from "mongoose";
import {
  getAllProductModels,
  getProductModelByCategory,
} from "../../models/products/Product.js";
import Category from "../../models/categories/Category.js";
import MarketingMessage from "../../models/marketing/MarketingMessage.js";
import Order from "../../models/orders/Order.js";
import ShopItem from "../../models/shop-items/ShopItem.js";
import User from "../../models/auth/User.js";
import { deleteProductImage } from "../../utils/uploads/productImageUpload.js";
import { deleteReviewImages } from "../../utils/uploads/reviewImageUpload.js";
import { sendReviewNotificationMail } from "../../utils/mail/mailer.js";

const editableTextFields = ["name", "subcategory", "size", "hsn", "description", "altText", "metaTitle", "metaKeywords"];
const editableNumberFields = ["price", "originalPrice", "stock", "tax", "discount"];
const badRequest = (message) => Object.assign(new Error(message), { statusCode: 400 });
const allowedDescriptionTags = new Set(["a", "b", "blockquote", "br", "div", "em", "font", "h3", "h4", "i", "img", "li", "ol", "p", "s", "span", "strong", "table", "tbody", "td", "th", "thead", "tr", "u", "ul"]);
const allowedAlignments = new Set(["left", "center", "right", "justify"]);
const safeHrefPattern = /^(https?:|mailto:|tel:|#|\/)/i;
const safeImageSrcPattern = /^(https?:|\/api\/media\/|\/uploads\/|\/assets\/)/i;
const allowedFontFaces = new Set(["arial", "georgia", "verdana", "courier new"]);

const getCatalogProductModels = async () => {
  const categoryNames = await Category.distinct("name");
  const models = [
    ...getAllProductModels(),
    ...categoryNames.filter(Boolean).map((category) => ({
      category,
      model: getProductModelByCategory(category),
    })),
  ];
  const uniqueByCollection = new Map();
  models.forEach((entry) => uniqueByCollection.set(entry.model.collection.collectionName, entry));
  return [...uniqueByCollection.values()];
};

const validateCatalogSelection = async (categoryName, subcategoryName = "") => {
  const category = await Category.findOne({ name: categoryName, status: 1 }).lean();
  if (!category) throw badRequest("Choose an active product category.");

  if (!subcategoryName) return;
  const hasSubcategory = (category.subcategories || []).some((subcategory) => {
    const name = typeof subcategory === "string" ? subcategory : subcategory?.name;
    const status = typeof subcategory === "string" ? 1 : Number(subcategory?.status ?? 1);
    return status === 1 && name === subcategoryName;
  });
  if (!hasSubcategory) throw badRequest("Choose an active subcategory for the selected category.");
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const attributeValue = (attrs = "", name) => {
  const pattern = new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const match = attrs.match(pattern);
  return match ? match[1] || match[2] || match[3] || "" : "";
};

const sanitizeDescriptionHtml = (value = "") => {
  const rawValue = String(value || "").trim();
  if (!rawValue) return "";

  if (!/<[a-z][\s\S]*>/i.test(rawValue)) {
    return escapeHtml(rawValue).replace(/\r?\n/g, "<br>");
  }

  return rawValue
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/?(?:iframe|object|embed|svg|math|form|input|button)[^>]*>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/<\s*(\/)?\s*([a-z0-9]+)([^>]*)>/gi, (match, closing, rawTagName, attrs = "") => {
      const tagName = String(rawTagName || "").toLowerCase();
      if (!allowedDescriptionTags.has(tagName)) return "";
      if (closing) return tagName === "font" ? "</font>" : `</${tagName}>`;
      if (tagName === "br") return "<br>";

      const style = attributeValue(attrs, "style");
      const alignAttr = attributeValue(attrs, "align");
      const alignMatch = style.match(/text-align\s*:\s*(left|center|right|justify)/i);
      const alignment = (alignMatch?.[1] || alignAttr || "").toLowerCase();
      const styleAttr = allowedAlignments.has(alignment) ? ` style="text-align: ${alignment};"` : "";

      if (tagName === "font") {
        const requestedSize = Number(attributeValue(attrs, "size"));
        const size = Number.isInteger(requestedSize) && requestedSize >= 1 && requestedSize <= 7 ? requestedSize : 3;
        const requestedFace = attributeValue(attrs, "face").trim();
        const face = allowedFontFaces.has(requestedFace.toLowerCase()) ? requestedFace : "Arial";
        return `<font size="${size}" face="${escapeHtml(face)}">`;
      }

      if (tagName === "a") {
        const href = attributeValue(attrs, "href").trim();
        const hrefAttr = safeHrefPattern.test(href) ? ` href="${escapeHtml(href)}" target="_blank" rel="noreferrer"` : "";
        return `<a${hrefAttr}${styleAttr}>`;
      }

      if (tagName === "img") {
        const src = attributeValue(attrs, "src").trim();
        if (!safeImageSrcPattern.test(src)) return "";
        const alt = escapeHtml(attributeValue(attrs, "alt").trim().slice(0, 120));
        return `<img src="${escapeHtml(src)}" alt="${alt}" loading="lazy">`;
      }

      return `<${tagName}${styleAttr}>`;
    })
    .trim();
};
const normalizeReviewRating = (value, fallback = 5) => {
  const rating = Number(value);

  if (!Number.isFinite(rating)) return fallback;
  return Math.min(5, Math.max(1, Math.round(rating)));
};

const reviewStatsFor = (reviews = []) => {
  const reviewCount = reviews.length;
  if (!reviewCount) return { averageRating: 0, reviewCount: 0 };

  const totalRating = reviews.reduce((total, review) => total + normalizeReviewRating(review.rating), 0);
  return { averageRating: Number((totalRating / reviewCount).toFixed(1)), reviewCount };
};

const productWithReviewSummary = (product = {}) => {
  const { reviews = [], ...safeProduct } = product;
  return { ...safeProduct, ...reviewStatsFor(reviews) };
};

const publicReviews = (reviews = []) =>
  reviews.map((review) => {
    const value = review.toObject ? review.toObject() : review;
    const { email, ...safeReview } = value;
    safeReview.rating = normalizeReviewRating(safeReview.rating);
    return safeReview;
  });

const adminReviewRowsFor = (product = {}) =>
  (product.reviews || []).map((review) => {
    const reviewData = review.toObject ? review.toObject() : review;
    return {
      ...reviewData,
      rating: normalizeReviewRating(reviewData.rating),
      productId: product._id,
      productName: product.name,
      productCode: product.productCode,
      productSlug: product.slug,
      productImage: product.image,
      category: product.category,
      subcategory: product.subcategory,
    };
  });

const createProductCode = async () => {
  const models = await getCatalogProductModels();
  const productGroups = await Promise.all(
    models.map(({ model }) => model.find({ productCode: /^PRD-/ }).select("productCode"))
  );
  const maxNumber = productGroups.flat().reduce((max, product) => {
    const value = Number(product.productCode?.replace(/\D/g, "") || 0);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);
  return `PRD-${String(maxNumber + 1).padStart(3, "0")}`;
};

const createProductSlug = (name, productCode) =>
  `${name || "product"}-${productCode}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const stockStatusFor = (stock) => {
  const value = Number(stock || 0);
  if (value <= 0) return "Out of Stock";
  if (value <= 10) return "Low Stock";
  return "Active";
};

const normalizeProductSize = (value) => String(value || "").trim().slice(0, 30);

const normalizeSizeQuantities = (value) => {
  if (value === undefined) return null;

  let parsed = value;
  if (typeof value === "string") {
    const trimmedValue = value.trim();
    if (!trimmedValue) return [];
    try {
      parsed = JSON.parse(trimmedValue);
    } catch {
      throw badRequest("sizeQuantities must be a valid array.");
    }
  }

  if (!Array.isArray(parsed)) throw badRequest("sizeQuantities must be an array.");

  const quantityBySize = new Map();
  parsed.forEach((item) => {
    if (!item || typeof item !== "object") throw badRequest("Size quantity entries are invalid.");
    const size = normalizeProductSize(item.size);
    if (!size) throw badRequest("Size quantity size is required.");
    const quantity = Number(item.quantity ?? 0);
    if (!Number.isFinite(quantity) || quantity < 0) {
      throw badRequest("Size quantity must be a valid positive number.");
    }
    quantityBySize.set(size, (quantityBySize.get(size) || 0) + Math.floor(quantity));
  });

  return [...quantityBySize.entries()].map(([size, quantity]) => ({ size, quantity }));
};

const stockForSize = (product, size) => {
  const sizeQuantities = Array.isArray(product?.sizeQuantities) ? product.sizeQuantities : [];
  if (!sizeQuantities.length) return Number(product?.stock || 0);

  const requestedSize = normalizeProductSize(size);
  const matchedSize = sizeQuantities.find((item) => normalizeProductSize(item.size) === requestedSize);
  return Number(matchedSize?.quantity || 0);
};

export const productStockStatusFor = stockStatusFor;

export const productStockForSize = stockForSize;

export const reduceProductStockForItems = async (items = []) => {
  const plans = new Map();

  for (const item of items) {
    const identifier = item.productId || item.id || item.productCode || item.slug;
    const product = await findProductById(identifier, { status: 1 });
    if (!product) throw badRequest("One of the selected products is no longer available.");

    const productKey = product._id.toString();
    const quantity = Math.max(1, Math.min(10, Number.parseInt(item.quantity || 1, 10)));
    const size = normalizeProductSize(item.size);
    const plan = plans.get(productKey) || { product, totalQuantity: 0, sizeQuantities: new Map() };
    plan.totalQuantity += quantity;
    if (size) plan.sizeQuantities.set(size, (plan.sizeQuantities.get(size) || 0) + quantity);
    plans.set(productKey, plan);
  }

  for (const { product, totalQuantity, sizeQuantities } of plans.values()) {
    if (totalQuantity > Number(product.stock || 0)) {
      throw badRequest(`${product.name} has only ${product.stock || 0} item(s) in stock.`);
    }

    if (Array.isArray(product.sizeQuantities) && product.sizeQuantities.length) {
      for (const [size, quantity] of sizeQuantities.entries()) {
        const available = stockForSize(product, size);
        if (quantity > available) {
          throw badRequest(`${product.name} size ${size} has only ${available} item(s) in stock.`);
        }
      }
    }
  }

  for (const { product, totalQuantity, sizeQuantities } of plans.values()) {
    product.stock = Math.max(0, Number(product.stock || 0) - totalQuantity);
    if (Array.isArray(product.sizeQuantities) && product.sizeQuantities.length) {
      product.sizeQuantities.forEach((entry) => {
        const size = normalizeProductSize(entry.size);
        if (sizeQuantities.has(size)) entry.quantity = Math.max(0, Number(entry.quantity || 0) - sizeQuantities.get(size));
      });
      product.markModified("sizeQuantities");
    }
    product.stockStatus = stockStatusFor(product.stock);
    await product.save();
  }
};

const uniqueMedia = (items) => [...new Set(items.filter(Boolean))].slice(0, 5);

const cleanImageName = (value = "") =>
  String(value || "")
    .trim()
    .replace(/[\\/\0]/g, "")
    .slice(0, 160);

const imageNameFromPath = (value = "") => {
  const name = String(value || "").split(/[\\/]/).pop() || "";
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
};

const imageNamesFor = (images = [], names = []) =>
  images.map((image, index) => cleanImageName(names[index]) || imageNameFromPath(image));

const imageNameMapFor = (images = [], names = []) => {
  const cleanNames = imageNamesFor(images, names);
  return new Map(images.map((image, index) => [image, cleanNames[index]]));
};

const parseJsonArrayField = (value, fieldName) => {
  if (value === undefined) return null;
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") throw badRequest(`${fieldName} must be an array.`);

  const trimmedValue = value.trim();
  if (!trimmedValue) return [];

  try {
    const parsed = JSON.parse(trimmedValue);
    if (!Array.isArray(parsed)) throw new Error("not-array");
    return parsed;
  } catch {
    throw badRequest(`${fieldName} must be a valid array.`);
  }
};

const parseExistingImageList = (value) => {
  const parsed = parseJsonArrayField(value, "existingImages");
  return parsed === null ? null : parsed.map((item) => String(item || "").trim()).filter(Boolean);
};

const galleryImagesFromRequest = (oldImages, uploadedImages, body) => {
  const galleryItems = parseJsonArrayField(body.galleryItems, "galleryItems");
  const oldImageSet = new Set(oldImages);

  if (galleryItems !== null) {
    const nextImages = galleryItems.map((item) => {
      if (!item || typeof item !== "object") throw badRequest("Gallery images are invalid.");
      if (item.type === "existing") {
        const value = String(item.value || "").trim();
        if (!oldImageSet.has(value)) throw badRequest("One or more existing product images are invalid.");
        return value;
      }
      if (item.type === "upload") {
        const index = Number(item.index);
        if (!Number.isInteger(index) || index < 0 || !uploadedImages[index]) {
          throw badRequest("One or more uploaded product images are invalid.");
        }
        return uploadedImages[index];
      }
      throw badRequest("Gallery images are invalid.");
    });

    return uniqueMedia(nextImages);
  }

  const requestedExistingImages = parseExistingImageList(body.existingImages);
  if (requestedExistingImages !== null) {
    return uniqueMedia([
      ...requestedExistingImages.filter((item) => oldImageSet.has(item)),
      ...uploadedImages,
    ]);
  }

  if (uploadedImages.length >= 2) return uniqueMedia(uploadedImages);
  if (uploadedImages.length) return uniqueMedia([...oldImages, ...uploadedImages]);
  return oldImages;
};

const moveMainImageFirst = (images, mainImageIndex) => {
  const nextImages = uniqueMedia(images);
  const index = Number(mainImageIndex || 0);

  if (!Number.isInteger(index) || index <= 0 || index >= nextImages.length) {
    return nextImages;
  }

  return [nextImages[index], ...nextImages.filter((_, itemIndex) => itemIndex !== index)];
};

const productInputFrom = (body, { partial = false } = {}) => {
  const input = {};

  for (const field of editableTextFields) {
    if (body[field] !== undefined) {
      input[field] = field === "description" ? sanitizeDescriptionHtml(body[field]) : String(body[field]).trim();
    }
  }

  for (const field of editableNumberFields) {
    if (body[field] !== undefined && body[field] !== "") {
      const value = Number(body[field]);
      if (!Number.isFinite(value) || value < 0) throw badRequest(`${field} must be a valid positive number.`);
      input[field] = value;
    }
  }

  if (body.category !== undefined) {
    input.category = String(body.category || "").trim();
    if (!input.category) throw badRequest("Choose a valid product category.");
  }

  const sizeQuantities = normalizeSizeQuantities(body.sizeQuantities);
  if (sizeQuantities !== null) {
    input.sizeQuantities = sizeQuantities;
    if (sizeQuantities.length) {
      input.size = sizeQuantities.map((item) => item.size).join(", ");
    }
    input.stock = sizeQuantities.reduce((total, item) => total + item.quantity, 0);
  }

  if (!partial && (!input.name || input.price === undefined || input.stock === undefined || !input.category)) {
    throw badRequest("Product name, category, price and stock are required.");
  }

  if (input.originalPrice === undefined && input.price !== undefined) input.originalPrice = input.price;
  if (input.originalPrice !== undefined && input.price !== undefined && input.originalPrice < input.price) {
    input.originalPrice = input.price;
  }
  if (input.stock !== undefined) input.stockStatus = stockStatusFor(input.stock);

  return input;
};

const productMediaReferenceFilter = (mediaPath) => ({
  $or: [
    { image: mediaPath },
    { images: mediaPath },
    { video: mediaPath },
    { pdf: mediaPath },
    { "reviews.image": mediaPath },
    { "reviews.images": mediaPath },
  ],
});

const mediaIsStillReferenced = async (mediaPath) => {
  const models = await getCatalogProductModels();
  const productChecks = models.map(({ model }) =>
    model.exists(productMediaReferenceFilter(mediaPath))
  );
  const references = await Promise.all([
    ...productChecks,
    Category.exists({ image: mediaPath }),
    MarketingMessage.exists({ image: mediaPath }),
    Order.exists({
      $or: [
        { "items.image": mediaPath },
        { "returnRequest.image": mediaPath },
        { "returnRequest.video": mediaPath },
      ],
    }),
    ShopItem.exists({
      $or: [
        { "item.image": mediaPath },
        { "item.images": mediaPath },
        { "item.video": mediaPath },
        { "item.pdf": mediaPath },
      ],
    }),
    User.exists({ "notifications.image": mediaPath }),
  ]);
  return references.some(Boolean);
};

const deleteMedia = async (paths) => {
  const uniquePaths = [...new Set(paths.filter(Boolean))];
  await Promise.all(uniquePaths.map(async (mediaPath) => {
    if (await mediaIsStillReferenced(mediaPath)) return;
    await deleteProductImage(mediaPath);
  }));
};

export const getProducts = asyncHandler(async (req, res) => {
  const filter = { status: 1 };

  if (req.query.category) filter.category = req.query.category;
  else filter.category = { $in: await Category.distinct("name", { status: 1 }) };
  if (req.admin && req.query.status !== undefined) filter.status = Number(req.query.status);

  const limit = Math.max(0, Math.min(Number(req.query.limit || 0), 200));
  if (req.query.category && !(await Category.exists({ name: req.query.category, status: 1 }))) {
    res.json({ success: true, data: [] });
    return;
  }

  const models = req.query.category
    ? [{ model: getProductModelByCategory(req.query.category) }]
    : await getCatalogProductModels();
  const productGroups = await Promise.all(
    models.map(({ model }) => model.find(filter).sort({ createdAt: -1 }).lean())
  );
  const products = productGroups
    .flat()
    .map(productWithReviewSummary)
    .sort((first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0));

  res.json({ success: true, data: limit > 0 ? products.slice(0, limit) : products });
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await findProductById(req.params.id, { status: 1 });

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const data = product.toObject();
  data.reviews = publicReviews(data.reviews);
  Object.assign(data, reviewStatsFor(data.reviews));
  res.json({ success: true, data });
});

export const createProduct = asyncHandler(async (req, res) => {
  const input = productInputFrom(req.body);
  await validateCatalogSelection(input.category, input.subcategory);
  const productCode = String(req.body.productCode || (await createProductCode())).trim().toUpperCase();
  const uploadedImages = req.productMedia?.images || [];
  const uploadedImageNames = req.productMedia?.imageNames || [];
  const uploadedVideo = req.productMedia?.video;
  const uploadedPdf = req.productMedia?.pdf;
  if (uploadedImages.length < 2 || uploadedImages.length > 5) {
    throw badRequest("Upload between 2 and 5 product images.");
  }
  const images = moveMainImageFirst(uploadedImages, req.body.mainImageIndex);
  const uploadedNameByImage = imageNameMapFor(uploadedImages, uploadedImageNames);
  const imageNames = imageNamesFor(images, images.map((image) => uploadedNameByImage.get(image)));

  try {
    const Product = getProductModelByCategory(input.category);
    const product = await Product.create({
      ...input,
      image: images[0] || "",
      imageName: imageNames[0] || "",
      images,
      imageNames,
      video: uploadedVideo?.url || "",
      videoName: uploadedVideo?.name || "",
      pdf: uploadedPdf?.url || "",
      pdfName: uploadedPdf?.name || "",
      productCode,
      slug: String(req.body.slug || createProductSlug(input.name, productCode)).trim(),
      status: 1,
      isActive: true,
    });
    req.markProductMediaCommitted?.();
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    await deleteMedia([...uploadedImages, uploadedVideo?.url, uploadedPdf?.url]);
    throw error;
  }
});

export const updateProduct = asyncHandler(async (req, res) => {
  const existingProduct = await findProductById(req.params.id);

  if (!existingProduct) {
    res.status(404);
    throw new Error("Product not found");
  }

  const update = productInputFrom(req.body, { partial: true });
  await validateCatalogSelection(
    update.category || existingProduct.category,
    update.subcategory === undefined ? existingProduct.subcategory : update.subcategory
  );
  const oldImages = uniqueMedia([...(existingProduct.images || []), existingProduct.image]);
  const oldImageNames = imageNamesFor(
    oldImages,
    existingProduct.imageNames?.length ? existingProduct.imageNames : [existingProduct.imageName]
  );
  const oldNameByImage = imageNameMapFor(oldImages, oldImageNames);
  const uploadedImages = req.productMedia?.images || [];
  const uploadedImageNames = req.productMedia?.imageNames || [];
  const uploadedVideo = req.productMedia?.video;
  const uploadedPdf = req.productMedia?.pdf;
  const uploadedNameByImage = imageNameMapFor(uploadedImages, uploadedImageNames);
  const requestedImages = galleryImagesFromRequest(oldImages, uploadedImages, req.body);
  const nextImages = moveMainImageFirst(requestedImages, req.body.mainImageIndex);
  const nextImageNames = imageNamesFor(
    nextImages,
    nextImages.map((image) => uploadedNameByImage.get(image) || oldNameByImage.get(image))
  );
  if (nextImages.length < 2 || nextImages.length > 5) {
    throw badRequest("Every product must have between 2 and 5 images.");
  }
  const removeVideo = String(req.body.removeVideo || "").toLowerCase() === "true";
  const removePdf = String(req.body.removePdf || "").toLowerCase() === "true";
  const nextVideo = uploadedVideo?.url || (removeVideo ? "" : existingProduct.video || "");
  const nextVideoName = uploadedVideo?.name || (removeVideo ? "" : existingProduct.videoName || "");
  const nextPdf = uploadedPdf?.url || (removePdf ? "" : existingProduct.pdf || "");
  const nextPdfName = uploadedPdf?.name || (removePdf ? "" : existingProduct.pdfName || "");
  const nextCategory = update.category || existingProduct.category;
  const updateData = {
    ...update,
    image: nextImages[0] || "",
    imageName: nextImageNames[0] || "",
    images: nextImages,
    imageNames: nextImageNames,
    video: nextVideo,
    videoName: nextVideoName,
    pdf: nextPdf,
    pdfName: nextPdfName,
  };

  let product;
  try {
    if (nextCategory !== existingProduct.category) {
      const nextProductData = { ...existingProduct.toObject(), ...updateData, category: nextCategory };
      delete nextProductData._id;
      delete nextProductData.__v;
      product = await getProductModelByCategory(nextCategory).create(nextProductData);
      await existingProduct.deleteOne();
    } else {
      product = await existingProduct.constructor.findByIdAndUpdate(existingProduct._id, updateData, {
        new: true,
        runValidators: true,
      });
    }
  } catch (error) {
    await deleteMedia([...uploadedImages, uploadedVideo?.url, uploadedPdf?.url]);
    throw error;
  }

  req.markProductMediaCommitted?.();
  try {
    await deleteMedia([
      ...oldImages.filter((item) => !nextImages.includes(item)),
      existingProduct.video && existingProduct.video !== nextVideo ? existingProduct.video : "",
      existingProduct.pdf && existingProduct.pdf !== nextPdf ? existingProduct.pdf : "",
    ]);
  } catch (error) {
    console.warn(`Product ${existingProduct.productCode || existingProduct._id} updated, but old media cleanup was skipped:`, error.message);
  }

  res.json({ success: true, data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const existingProduct = await findProductById(req.params.id);

  if (!existingProduct) {
    res.status(404);
    throw new Error("Product not found");
  }

  const media = [
    ...(existingProduct.images || []),
    existingProduct.image,
    existingProduct.video,
    existingProduct.pdf,
  ];
  const product = await existingProduct.constructor.findByIdAndUpdate(
    existingProduct._id,
    {
      status: 0,
      isActive: false,
      deletedAt: new Date(),
      image: "",
      imageName: "",
      images: [],
      imageNames: [],
      video: "",
      videoName: "",
      pdf: "",
      pdfName: "",
    },
    { new: true }
  );
  await deleteMedia(media);

  res.json({ success: true, data: product });
});

export const permanentlyDeleteProduct = asyncHandler(async (req, res) => {
  const existingProduct = await findProductById(req.params.id);

  if (!existingProduct) {
    res.status(404);
    throw new Error("Product not found");
  }
  if (Number(existingProduct.status) !== 0) {
    throw badRequest("Move the product to Deleted Products before permanently deleting it.");
  }

  const productMedia = [
    ...(existingProduct.images || []),
    existingProduct.image,
    existingProduct.video,
    existingProduct.pdf,
  ];
  const reviewMedia = (existingProduct.reviews || []).flatMap((review) => [
    ...(review.images || []),
    review.image,
  ]).filter(Boolean);

  await existingProduct.deleteOne();
  await Promise.all([
    deleteMedia(productMedia),
    deleteReviewImages(reviewMedia),
  ]);

  res.json({
    success: true,
    message: "Product permanently deleted.",
    data: { _id: existingProduct._id },
  });
});

export const addProductReview = asyncHandler(async (req, res) => {
  const product = await findProductById(req.params.id, { status: 1 });
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const name = String(req.user?.name || "").trim();
  const comment = String(req.body.comment || "").trim();
  if (!name || !comment) throw badRequest("Verified user and comment are required.");
  if (comment.length > 600) throw badRequest("Review comment must be 600 characters or fewer.");
  const rating = Number(req.body.rating);

  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    throw badRequest("Choose a rating between 1 and 5.");
  }

  const images = req.reviewImages || [];
  try {
    product.reviews.unshift({
      userId: req.user._id,
      email: req.user.email,
      name,
      comment,
      rating: normalizeReviewRating(rating),
      image: images[0] || "",
      images,
    });
    await product.save();
    req.markReviewImagesCommitted?.();
    const savedReview = product.reviews[0];
    sendReviewNotificationMail({ product, review: savedReview }).catch((error) => {
      console.error(`Review notification mail failed for ${product.productCode || product._id}:`, error.message);
    });
    res.status(201).json({ success: true, data: publicReviews(product.reviews) });
  } catch (error) {
    await deleteReviewImages(images);
    throw error;
  }
});

export const getAdminReviews = asyncHandler(async (req, res) => {
  const models = await getCatalogProductModels();
  const productGroups = await Promise.all(
    models.map(async ({ model }) => {
      const products = await model
        .find({ "reviews.0": { $exists: true } })
        .select("name productCode slug image category subcategory reviews")
        .lean();
      return products.flatMap(adminReviewRowsFor);
    })
  );

  const reviews = productGroups
    .flat()
    .sort((first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0));

  res.json({ success: true, data: reviews });
});

export const deleteAdminProductReview = asyncHandler(async (req, res) => {
  const product = await findProductById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const review = product.reviews.id(req.params.reviewId);
  if (!review) {
    res.status(404);
    throw new Error("Review not found");
  }

  const images = [...(review.images || []), review.image].filter(Boolean);
  product.reviews.pull(review._id);
  await product.save();
  await deleteReviewImages(images);

  res.json({ success: true, data: { productId: product._id, reviewId: req.params.reviewId } });
});

export const deleteProductReview = asyncHandler(async (req, res) => {
  const product = await findProductById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const review = product.reviews.id(req.params.reviewId);
  if (!review) {
    res.status(404);
    throw new Error("Review not found");
  }
  if (String(review.userId) !== String(req.user._id)) {
    res.status(403);
    throw new Error("You can delete only your own review.");
  }

  const images = [...(review.images || []), review.image].filter(Boolean);
  product.reviews.pull(review._id);
  await product.save();
  await deleteReviewImages(images);
  res.json({ success: true, data: publicReviews(product.reviews) });
});

export const getMyReviews = asyncHandler(async (req, res) => {
  const models = await getCatalogProductModels();
  const productGroups = await Promise.all(
    models.map(async ({ model }) => {
      const products = await model
        .find({ "reviews.userId": req.user._id })
        .select("name productCode slug image reviews")
        .lean();
      return products.flatMap((product) =>
        product.reviews
          .filter((review) => String(review.userId) === String(req.user._id))
          .map((review) => ({
            ...publicReviews([review])[0],
            productId: product._id,
            productName: product.name,
            productCode: product.productCode,
            productSlug: product.slug,
            productImage: product.image,
          }))
      );
    })
  );

  const reviews = productGroups
    .flat()
    .sort((first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0));
  res.json({ success: true, data: reviews });
});
export const findProductById = async (id, extraFilter = {}) => {
  const identifier = decodeURIComponent(String(id || "").trim());
  const identifierFilter = [{ productCode: identifier.toUpperCase() }, { slug: identifier }];

  if (mongoose.Types.ObjectId.isValid(identifier)) identifierFilter.push({ _id: identifier });

  const models = await getCatalogProductModels();
  for (const { model } of models) {
    const product = await model.findOne({ ...extraFilter, $or: identifierFilter });
    if (product) return product;
  }

  return null;
};
