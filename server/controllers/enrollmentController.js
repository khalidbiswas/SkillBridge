import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";

// @desc    Create a pending enrollment (before payment)
// @route   POST /api/enrollments
const createEnrollment = async (req, res) => {
  try {
    const { courseId } = req.body;
    if (!courseId) {
      return res.status(400).json({ message: "courseId is required." });
    }

    // 1. Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    // 2. Business rule: check available seats
    if (course.enrolledCount >= course.seats) {
      return res.status(400).json({ message: "Sorry, no seats available for this course." });
    }

    // 3. Business rule: prevent duplicate enrollment
    const existing = await Enrollment.findOne({
      student: req.user.id,
      course: courseId,
    });
    if (existing) {
      return res.status(409).json({
        message: "You have already enrolled in or started checkout for this course.",
        enrollment: existing,
      });
    }

    // 4. Create pending enrollment
    const enrollment = await Enrollment.create({
      student: req.user.id, // Always from verified JWT
      course: courseId,
      amount: course.price,
      status: "Pending",
      paymentStatus: "Unpaid",
    });

    res.status(201).json({
      message: "Enrollment created. Proceed to payment.",
      enrollment,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get logged-in student's enrollment history
// @route   GET /api/enrollments/my-enrollments
const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .populate("course", "title category level price thumbnail")
      .sort({ createdAt: -1 });

    res.status(200).json({ enrollments });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get enrolled students for a specific course (Instructor owner or Admin)
// @route   GET /api/enrollments/course/:courseId
const getCourseEnrollments = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    // Ownership check
    if (
      course.instructor.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Forbidden. You can only view enrollments for your own courses.",
      });
    }

    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ enrollments });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update enrollment status (Instructor owner or Admin)
// @route   PATCH /api/enrollments/:id/status
const updateEnrollmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "Paid", "Approved", "Completed", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const enrollment = await Enrollment.findById(req.params.id).populate("course");
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found." });
    }

    // Ownership check: only the course's instructor or an admin can update status
    if (
      enrollment.course.instructor.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Forbidden. You do not have permission to update this enrollment.",
      });
    }

    enrollment.status = status;
    await enrollment.save();

    res.status(200).json({
      message: "Enrollment status updated.",
      enrollment,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export {
  createEnrollment,
  getMyEnrollments,
  getCourseEnrollments,
  updateEnrollmentStatus,
};