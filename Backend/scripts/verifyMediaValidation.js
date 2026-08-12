import { validateMediaFile } from "../src/utils/uploads/gridFsMedia.js";
import { getProductModelByCategory } from "../src/models/products/Product.js";

const pdf = Buffer.from("255044462d312e370a68656c6c6f0a2525454f46", "hex");
const mp4 = Buffer.from("000000186674797069736f6d0000020069736f6d69736f32", "hex");

const pdfValidation = await validateMediaFile(
  { buffer: pdf, mimetype: "application/pdf", originalname: "guide.pdf" },
  "pdf"
);
const videoValidation = await validateMediaFile(
  { buffer: mp4, mimetype: "video/mp4", originalname: "product.mp4" },
  "video"
);

let fakePdfRejected = false;
try {
  await validateMediaFile(
    { buffer: Buffer.from("not a pdf"), mimetype: "application/pdf", originalname: "fake.pdf" },
    "pdf"
  );
} catch {
  fakePdfRejected = true;
}

if (
  pdfValidation.mimeType !== "application/pdf" ||
  videoValidation.mimeType !== "video/mp4" ||
  !fakePdfRejected
) {
  throw new Error("Media signature validation failed.");
}

const Product = getProductModelByCategory("Mens");
const product = new Product({
  name: "Media persistence check",
  category: "Mens",
  price: 1000,
  stock: 1,
  image: "/api/media/66aa11bb22cc33dd44ee5501",
  images: [
    "/api/media/66aa11bb22cc33dd44ee5501",
    "/api/media/66aa11bb22cc33dd44ee5502",
  ],
  video: "/api/media/66aa11bb22cc33dd44ee5503",
  videoName: "demo.mp4",
  pdf: "/api/media/66aa11bb22cc33dd44ee5504",
  pdfName: "guide.pdf",
});
const schemaError = product.validateSync();
if (
  schemaError ||
  product.image !== product.images[0] ||
  !product.video ||
  product.videoName !== "demo.mp4" ||
  !product.pdf ||
  product.pdfName !== "guide.pdf"
) {
  throw schemaError || new Error("Product media schema persistence validation failed.");
}

console.log("media signature and product schema validation passed");
