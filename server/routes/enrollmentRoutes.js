import express from "express";
import {
  createEnrollment,
  getMyEnrollments,
  getCourseEnrollments,
  updateEnrollmentStatus,
} from "../controllers/enrollmentController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyRole from "../middleware/verifyRole.js";

const router = express.Router();

// Student creates an enrollment
router.post("/", verifyToken, verifyRole("student"), createEnrollment);

// Student views their own enrollments
router.get("/my-enrollments", verifyToken, verifyRole("student"), getMyEnrollments);

// Instructor (owner) or Admin views enrolled students of a course
router.get(
  "/course/:courseId",
  verifyToken,
  verifyRole("instructor", "admin"),
  getCourseEnrollments
);

// Instructor (owner) or Admin updates enrollment status
router.patch(
  "/:id/status",
  verifyToken,
  verifyRole("instructor", "admin"),
  updateEnrollmentStatus
);

export default router;