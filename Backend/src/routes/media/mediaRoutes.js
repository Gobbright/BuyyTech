import express from "express";
import { streamMedia } from "../../controllers/media/mediaController.js";

const router = express.Router();

router.get("/:id", streamMedia);
router.head("/:id", streamMedia);

export default router;
