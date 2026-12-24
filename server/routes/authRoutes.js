import express from "express";
import { register, login, getMe } from "../controllers/authController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyRole from "../middleware/verifyRole.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", verifyToken, getMe);

// Quick test route to verify role-based protection
router.get("/admin-test", verifyToken, verifyRole("admin"), (req, res) => {
  res.json({ message: "Welcome, Admin! You passed both verifyToken and verifyRole." });
});

export default router;