import express from "express";
import {
  getAllUsers,
  updateUserRole,
  toggleBlockUser,
  getAdminStats,
} from "../controllers/adminController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyRole from "../middleware/verifyRole.js";

const router = express.Router();

// Protect all routes in this file for admins only
router.use(verifyToken, verifyRole("admin"));

router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/block", toggleBlockUser);
router.get("/stats", getAdminStats);

export default router;