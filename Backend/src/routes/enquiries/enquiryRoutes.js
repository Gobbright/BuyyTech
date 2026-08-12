import express from "express";
import {
  createEnquiry,
  deleteEnquiry,
  getEnquiries,
  updateEnquiryStatus,
} from "../../controllers/enquiries/enquiryController.js";

import { protectAdmin, requireAdminPermission } from "../../middleware/auth/adminAuthMiddleware.js";

const router = express.Router();

router.route("/")
  .get(protectAdmin, requireAdminPermission("enquiries"), getEnquiries)
  .post(createEnquiry);
router.route("/:id")
  .put(protectAdmin, requireAdminPermission("enquiries"), updateEnquiryStatus)
  .delete(protectAdmin, requireAdminPermission("enquiries"), deleteEnquiry);

export default router;
