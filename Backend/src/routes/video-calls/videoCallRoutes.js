import express from "express";
import {
  createVideoCall,
  deleteVideoCall,
  getMyVideoCalls,
  getVideoCalls,
  updateVideoCall,
} from "../../controllers/video-calls/videoCallController.js";

import { protectAdmin, requireAdminPermission } from "../../middleware/auth/adminAuthMiddleware.js";
import { attachUserIfAuthenticated, protect } from "../../middleware/auth/authMiddleware.js";

const router = express.Router();

router.route("/")
  .get(protectAdmin, requireAdminPermission("video-calls"), getVideoCalls)
  .post(attachUserIfAuthenticated, createVideoCall);
router.get("/mine", protect, getMyVideoCalls);
router.route("/:id")
  .put(protectAdmin, requireAdminPermission("video-calls"), updateVideoCall)
  .delete(protectAdmin, requireAdminPermission("video-calls"), deleteVideoCall);

export default router;
