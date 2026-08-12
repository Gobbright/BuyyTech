import "dotenv/config";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const API_BASE_URL = String(process.env.API_BASE_URL || "http://localhost:5000/api").replace(/\/$/, "");
const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const expectedUploadProductCode = "BT-API-GRIDFS-001";

const api = async (pathName, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${pathName}`, options);
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json") ? await response.json() : await response.text();
  if (!response.ok) throw new Error(`${options.method || "GET"} ${pathName}: ${body?.message || body || response.status}`);
  return body;
};

const requireRows = (label, result, minimum = 1) => {
  const rows = Array.isArray(result?.data) ? result.data : [];
  if (rows.length < minimum) throw new Error(`${label} needs at least ${minimum} row(s), found ${rows.length}.`);
  return rows;
};

const verifyMedia = async (urls = []) => {
  for (const url of urls) {
    if (!/^\/api\/media\/[a-f\d]{24}$/i.test(url)) throw new Error(`Product media is not a GridFS URL: ${url}`);
    const response = await fetch(new URL(url, API_BASE_URL).toString());
    const bytes = await response.arrayBuffer();
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/") || bytes.byteLength < 1) {
      throw new Error(`GridFS media could not be viewed: ${url}`);
    }
  }
};

const createUploadProduct = async (token, existingProducts) => {
  const existing = existingProducts.find((product) => product.productCode === expectedUploadProductCode);
  if (existing) return existing;

  const imagePath = path.resolve(scriptDirectory, "../../frontend/src/assets/hero.png");
  const image = await readFile(imagePath);
  const form = new FormData();
  const fields = {
    name: "BuyyTech GridFS Upload Verified Product",
    productCode: expectedUploadProductCode,
    category: "Accessories",
    subcategory: "Chargers",
    originalPrice: 3499,
    price: 2999,
    stock: 12,
    tax: 18,
    size: "Standard",
    sizeQuantities: JSON.stringify([{ size: "Standard", quantity: 12 }]),
    discount: 14,
    hsn: "85044090",
    altText: "BuyyTech GridFS verified charger",
    metaTitle: "BuyyTech GridFS Upload Verified Product",
    metaKeywords: "buyytech, gridfs, charger",
    description: "<p>Created through the real admin multipart product API and stored in GridFS.</p>",
    mainImageIndex: 0,
  };
  Object.entries(fields).forEach(([key, value]) => form.append(key, String(value)));
  form.append("images", new Blob([image], { type: "image/png" }), "gridfs-upload-front.png");
  form.append("images", new Blob([image], { type: "image/png" }), "gridfs-upload-detail.png");

  const created = await api("/products", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return created.data;
};

const run = async () => {
  const login = await api("/auth/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@buyytech.com", password: "admin123", loginType: "admin" }),
  });
  const token = login.token;
  const headers = { Authorization: `Bearer ${token}` };

  const [
    productsResult,
    categoriesResult,
    ordersResult,
    returnsResult,
    deliveryTodayResult,
    deliveryUndeliveredResult,
    deliveryReturnsResult,
    paymentsResult,
    reviewsResult,
    usersResult,
    videoCallsResult,
    enquiriesResult,
    couponsResult,
    marketingResult,
    storageResult,
  ] = await Promise.all([
    api("/products", { headers }),
    api("/categories/admin/list?status=all", { headers }),
    api("/orders", { headers }),
    api("/orders/returns", { headers }),
    api("/orders/delivery?view=today", { headers }),
    api("/orders/delivery?view=undelivered", { headers }),
    api("/orders/delivery?view=returns", { headers }),
    api("/payments/transactions", { headers }),
    api("/products/admin/reviews", { headers }),
    api("/auth/users", { headers }),
    api("/video-calls", { headers }),
    api("/enquiries", { headers }),
    api("/marketing/coupons", { headers }),
    api("/marketing/messages", { headers }),
    api("/admin-tools/storage", { headers }),
  ]);

  const products = requireRows("Products", productsResult);
  const orders = requireRows("Orders", ordersResult, 6);
  const payments = requireRows("Payments", paymentsResult, 4);
  requireRows("Categories", categoriesResult);
  requireRows("Returns", returnsResult);
  requireRows("Delivery today", deliveryTodayResult);
  requireRows("Delivery undelivered", deliveryUndeliveredResult);
  requireRows("Delivery returns", deliveryReturnsResult);
  requireRows("Reviews", reviewsResult);
  requireRows("Users", usersResult);
  requireRows("Video calls", videoCallsResult);
  requireRows("Enquiries", enquiriesResult);
  requireRows("Coupons", couponsResult);
  requireRows("Marketing messages", marketingResult);
  if (!storageResult?.data) throw new Error("Storage summary is unavailable.");

  for (const status of ["Confirmed", "Shipped", "Delivered", "Cancelled"]) {
    if (!orders.some((order) => order.status === status)) throw new Error(`Orders page has no ${status} row.`);
  }
  for (const status of ["Pending", "Verified", "Failed", "Refunded"]) {
    if (!payments.some((payment) => payment.paymentStatus === status)) {
      throw new Error(`Payments page has no ${status} row.`);
    }
  }

  const uploadedProduct = await createUploadProduct(token, products);
  const productView = await api(`/products/${uploadedProduct._id}`, { headers });
  const images = [...new Set([productView.data.image, ...(productView.data.images || [])].filter(Boolean))];
  if (images.length < 2) throw new Error("Uploaded product did not retain at least two images.");
  await verifyMedia(images.slice(0, 2));

  const refreshedProducts = requireRows("Refreshed products", await api("/products", { headers }));
  if (!refreshedProducts.some((product) => product._id === uploadedProduct._id)) {
    throw new Error("Uploaded GridFS product is not visible in the product list.");
  }

  console.log(JSON.stringify({
    api: API_BASE_URL,
    pagesVerified: 15,
    orders: orders.length,
    paymentRows: payments.length,
    products: refreshedProducts.length,
    gridFsProduct: uploadedProduct.productCode,
    gridFsImagesViewed: 2,
    result: "all admin demo flows passed",
  }, null, 2));
};

run().catch((error) => {
  console.error("Admin flow verification failed:", error.message);
  process.exit(1);
});
