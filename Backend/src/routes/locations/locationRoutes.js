import express from "express";
import { getPincodeLocation } from "../../controllers/locations/pincodeController.js";

const router = express.Router();

router.get("/pincode/:pincode", getPincodeLocation);

export default router;
