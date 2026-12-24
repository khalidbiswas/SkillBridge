import express from "express";
import {
  initPayment,
  paymentSuccess,
  paymentFailOrCancel,
} from "../controllers/paymentController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyRole from "../middleware/verifyRole.js";

const router = express.Router();

// Only logged-in students can initiate payment
router.post("/init", verifyToken, verifyRole("student"), initPayment);

// Public callbacks called by SSLCommerz server (no JWT header)
router.post("/success", paymentSuccess);
router.post("/fail", paymentFailOrCancel);
router.post("/cancel", paymentFailOrCancel);

export default router;