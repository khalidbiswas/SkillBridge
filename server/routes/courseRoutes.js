import express from "express";
import {
  getCourses,
  getCourseById,
  getMyCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/courseController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyRole from "../middleware/verifyRole.js";

const router = express.Router();

// Public routes
router.get("/", getCourses);

// Protected route (must be placed BEFORE "/:id" so Express doesn't treat "my-courses" as an ID)
router.get(
  "/my-courses",
  verifyToken,
  verifyRole("instructor", "admin"),
  getMyCourses
);

// Public single course route
router.get("/:id", getCourseById);

// Protected Instructor / Admin routes
router.post("/", verifyToken, verifyRole("instructor", "admin"), createCourse);
router.put(
  "/:id",
  verifyToken,
  verifyRole("instructor", "admin"),
  updateCourse
);
router.delete(
  "/:id",
  verifyToken,
  verifyRole("instructor", "admin"),
  deleteCourse
);

export default router;