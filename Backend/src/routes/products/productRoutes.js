import express from "express";
import {
  addProductReview,
  createProduct,
  deleteAdminProductReview,
  deleteProductReview,
  deleteProduct,
  permanentlyDeleteProduct,
  getAdminReviews,
  getMyReviews,
  getProductById,
  getProducts,
  updateProduct,
} from "../../controllers/products/productController.js";
import { protect } from "../../middleware/auth/authMiddleware.js";
import { protectAdmin, requireAdminPermission } from "../../middleware/auth/adminAuthMiddleware.js";
import { uploadProductMedia } from "../../utils/uploads/productMediaUpload.js";
import { uploadReviewImages } from "../../utils/uploads/reviewImageUpload.js";
import uploadRateLimiter from "../../middleware/uploadRateLimiter.js";

const router = express.Router();

router.get("/admin/list", protectAdmin, requireAdminPermission("products"), getProducts);
router.get("/admin/reviews", protectAdmin, requireAdminPermission("reviews"), getAdminReviews);
router.delete("/admin/reviews/:productId/:reviewId", protectAdmin, requireAdminPermission("reviews"), deleteAdminProductReview);
router.get("/reviews/mine", protect, getMyReviews);
router.route("/")
  .get(getProducts)
  .post(protectAdmin, requireAdminPermission("product-add"), uploadRateLimiter, uploadProductMedia, createProduct);
router.route("/:id/reviews").post(protect, uploadRateLimiter, uploadReviewImages, addProductReview);
router.delete("/:id/reviews/:reviewId", protect, deleteProductReview);
router.delete("/:id/permanent", protectAdmin, requireAdminPermission("products"), permanentlyDeleteProduct);
router.route("/:id")
  .get(getProductById)
  .put(protectAdmin, requireAdminPermission("products"), uploadRateLimiter, uploadProductMedia, updateProduct)
  .delete(protectAdmin, requireAdminPermission("products"), deleteProduct);

export default router;
