import Course from "../models/Course.js";

// @desc    Get all courses (search, filter, sort, pagination)
// @route   GET /api/courses
const getCourses = async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      level = "",
      sort = "newest",
      page = 1,
      limit = 6,
    } = req.query;

    // 1. Build dynamic filter object
    const query = {};

    if (search) {
      query.title = { $regex: search, $options: "i" }; // Case-insensitive search
    }
    if (category) {
      query.category = category;
    }
    if (level) {
      query.level = level;
    }

    // 2. Determine sort order
    let sortOption = { createdAt: -1 }; // newest default
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };

    // 3. Calculate pagination
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Number(limit));
    const skip = (pageNum - 1) * limitNum;

    // 4. Fetch courses + total count
    const [courses, total] = await Promise.all([
      Course.find(query)
        .populate("instructor", "name email")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Course.countDocuments(query),
    ]);

    res.status(200).json({
      courses,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get a single course by ID
// @route   GET /api/courses/:id
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      "instructor",
      "name email"
    );
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }
    res.status(200).json({ course });
  } catch (error) {
    res.status(500).json({ message: "Invalid course ID or server error." });
  }
};

// @desc    Get courses created by the logged-in instructor
// @route   GET /api/courses/my-courses
const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ courses });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create a new course
// @route   POST /api/courses
const createCourse = async (req, res) => {
  try {
    const { title, description, category, level, price, thumbnail, seats } =
      req.body;

    if (!title || !description || !category || price === undefined) {
      return res
        .status(400)
        .json({ message: "Title, description, category, and price are required." });
    }

    const course = await Course.create({
      title,
      description,
      category,
      level: level || "Beginner",
      price: Number(price),
      thumbnail: thumbnail || "",
      seats: Number(seats) || 30,
      instructor: req.user.id, // Always taken from verified JWT, never from req.body
    });

    res.status(201).json({ message: "Course created successfully", course });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a course (owner or admin only)
// @route   PUT /api/courses/:id
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    // Ownership check
    if (
      course.instructor.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Forbidden. You can only edit your own courses." });
    }

    const { title, description, category, level, price, thumbnail, seats } =
      req.body;

    course.title = title ?? course.title;
    course.description = description ?? course.description;
    course.category = category ?? course.category;
    course.level = level ?? course.level;
    course.price = price !== undefined ? Number(price) : course.price;
    course.thumbnail = thumbnail ?? course.thumbnail;
    course.seats = seats !== undefined ? Number(seats) : course.seats;

    const updatedCourse = await course.save();
    res
      .status(200)
      .json({ message: "Course updated successfully", course: updatedCourse });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a course (owner or admin only)
// @route   DELETE /api/courses/:id
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    // Ownership check
    if (
      course.instructor.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Forbidden. You can only delete your own courses." });
    }

    await course.deleteOne();
    res.status(200).json({ message: "Course deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export {
  getCourses,
  getCourseById,
  getMyCourses,
  createCourse,
  updateCourse,
  deleteCourse,
};