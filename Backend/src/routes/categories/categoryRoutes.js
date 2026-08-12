import express from "express";
import {
  addSubcategory,
  createCategory,
  deleteCategory,
  deleteSubcategory,
  getCategories,
  updateCategory,
  updateSubcategory,
} from "../../controllers/categories/categoryController.js";

import { protectAdmin, requireAdminPermission } from "../../middleware/auth/adminAuthMiddleware.js";
import { uploadCategoryImage } from "../../utils/uploads/categoryImageUpload.js";
import uploadRateLimiter from "../../middleware/uploadRateLimiter.js";

const router = express.Router();

router.get("/admin/list", protectAdmin, requireAdminPermission("category"), getCategories);
router.route("/").get(getCategories).post(protectAdmin, requireAdminPermission("category"), uploadRateLimiter, uploadCategoryImage, createCategory);
router.route("/:id")
  .put(protectAdmin, requireAdminPermission("category"), uploadRateLimiter, uploadCategoryImage, updateCategory)
  .delete(protectAdmin, requireAdminPermission("category"), deleteCategory);
router.post("/:id/subcategories", protectAdmin, requireAdminPermission("category"), addSubcategory);
router.route("/:id/subcategories/:subcategoryCode")
  .put(protectAdmin, requireAdminPermission("category"), updateSubcategory)
  .delete(protectAdmin, requireAdminPermission("category"), deleteSubcategory);

export default router;
