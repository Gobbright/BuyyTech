import mongoose from "mongoose";

const productReviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 5,
    },
    image: {
      type: String,
      default: "",
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (items) => items.length <= 5,
        message: "A review can have a maximum of 5 photos.",
      },
    },
  },
  { timestamps: true }
);
const productSizeQuantitySchema = new mongoose.Schema(
  {
    size: {
      type: String,
      trim: true,
      required: true,
      maxlength: 30,
    },
    quantity: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);


export const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    productCode: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    slug: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    subcategory: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      min: 0,
      default: 0,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    size: {
      type: String,
      default: "",
      trim: true,
    },
    sizeQuantities: {
      type: [productSizeQuantitySchema],
      default: [],
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    hsn: {
      type: String,
      default: "",
      trim: true,
    },
    stockStatus: {
      type: String,
      default: "Active",
    },
    status: {
      type: Number,
      enum: [0, 1],
      default: 1,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    image: {
      type: String,
      default: "",
    },
    imageName: {
      type: String,
      default: "",
      trim: true,
    },
    imageNames: {
      type: [String],
      default: [],
      validate: {
        validator: (items) => items.length <= 5,
        message: "A product can have a maximum of 5 image names.",
      },
    },
    altText: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
    metaTitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
    metaKeywords: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (items) => items.length <= 5,
        message: "A product can have a maximum of 5 images.",
      },
    },
    video: {
      type: String,
      default: "",
      trim: true,
    },
    videoName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 180,
    },
    pdf: {
      type: String,
      default: "",
      trim: true,
    },
    pdfName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 180,
    },
    description: {
      type: String,
      default: "",
    },
    reviews: {
      type: [productReviewSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.index(
  { deletedAt: 1 },
  {
    expireAfterSeconds: 60 * 60 * 24 * 30,
    partialFilterExpression: { status: 0, deletedAt: { $type: "date" } },
  }
);

export const productCollections = {
  Computers: "computerproducts",
  "Computer Components": "computercomponentproducts",
  "Laptop & Computer Accessories": "laptopcomputeraccessoryproducts",
  "Storage Devices": "storagedeviceproducts",
  "Networking Devices": "networkingdeviceproducts",
  "Monitors & Displays": "monitordisplayproducts",
  "Printers & Scanners": "printerscannerproducts",
  "CCTV & Security Systems": "cctvsecurityproducts",
  "Mobile & Tablet Accessories": "mobiletabletaccessoryproducts",
  "Audio & Entertainment": "audioentertainmentproducts",
  "Gaming Accessories": "gamingaccessoryproducts",
  "Smart Devices": "smartdeviceproducts",
  "Power & Backup": "powerbackupproducts",
  "Office & IT Essentials": "officeitessentialproducts",
  // Keep legacy collections registered so existing local data is not orphaned.
  Mobiles: "mobileproducts",
  Laptops: "laptopproducts",
  Audio: "audioproducts",
  Accessories: "accessoriesproduct",
  "Smart Home": "smarthomeproducts",
};

export const productCategories = Object.keys(productCollections);

export const getProductModelByCategory = (category = "Computers") => {
  const normalizedCategory = String(category || "").trim();
  if (!normalizedCategory) throw new Error("Product category is required.");
  const modelName = `${normalizedCategory.replace(/[^a-z0-9]/gi, "")}Product`;
  const collectionName = productCollections[normalizedCategory]
    || normalizedCategory.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 48) + "products";

  return mongoose.models[modelName] || mongoose.model(modelName, productSchema, collectionName);
};

export const getAllProductModels = () =>
  productCategories.map((category) => ({
    category,
    model: getProductModelByCategory(category),
  }));

export const LegacyProduct =
  mongoose.models.LegacyProduct || mongoose.model("LegacyProduct", productSchema, "products");

const Product = getProductModelByCategory("Computers");

export default Product;
