import express from "express";
import {
  downloadAdminMedia,
  downloadDatabaseBackup,
  downloadMediaArchive,
  getAdminNotificationCounts,
  getDatabaseStorage,
  listAdminMedia,
  markAdminNotificationsRead,
} from "../../controllers/admin-tools/adminToolsController.js";
import { protectAdmin, requireMainAdmin } from "../../middleware/auth/adminAuthMiddleware.js";

const router = express.Router();

router.use(protectAdmin);
router.get("/notification-counts", getAdminNotificationCounts);
router.patch("/notification-counts/read", markAdminNotificationsRead);
router.use(requireMainAdmin);
router.get("/media", listAdminMedia);
router.get("/storage", getDatabaseStorage);
router.get("/media/:id/download", downloadAdminMedia);
router.post("/media/download", downloadMediaArchive);
router.get("/backup", downloadDatabaseBackup);

export default router;
