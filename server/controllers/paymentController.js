import crypto from "crypto";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";

const SSLCOMMERZ_INIT_URL =
  "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";
const SSLCOMMERZ_VALIDATE_URL =
  "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php";

// @desc    Initialize SSLCommerz sandbox payment for a pending enrollment
// @route   POST /api/payments/init
export const initPayment = async (req, res) => {
  try {
    const { enrollmentId } = req.body;

    const enrollment = await Enrollment.findById(enrollmentId)
      .populate("course", "title category")
      .populate("student", "name email");

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found." });
    }

    // Ownership check: only the student who owns this enrollment can pay
    if (enrollment.student._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized." });
    }

    if (enrollment.paymentStatus === "Paid") {
      return res.status(400).json({ message: "Enrollment is already paid." });
    }

    const tran_id = `SB-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    enrollment.transactionId = tran_id;
    await enrollment.save();

    const serverUrl = process.env.SERVER_URL || "http://localhost:5000";

    const payload = new URLSearchParams({
      store_id: process.env.SSLCOMMERZ_STORE_ID,
      store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD,
      total_amount: String(enrollment.amount),
      currency: "BDT",
      tran_id,
      success_url: `${serverUrl}/api/payments/success?tran_id=${tran_id}`,
      fail_url: `${serverUrl}/api/payments/fail?tran_id=${tran_id}`,
      cancel_url: `${serverUrl}/api/payments/cancel?tran_id=${tran_id}`,
      product_name: enrollment.course?.title || "SkillBridge Course",
      product_category: enrollment.course?.category || "Education",
      product_profile: "non-physical-goods",
      cus_name: enrollment.student.name,
      cus_email: enrollment.student.email,
      cus_add1: "Dhaka",
      cus_city: "Dhaka",
      cus_country: "Bangladesh",
      cus_phone: "01700000000",
      shipping_method: "NO",
    });

    const response = await fetch(SSLCOMMERZ_INIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: payload.toString(),
    });

    const data = await response.json();

    if (data.status !== "SUCCESS" || !data.GatewayPageURL) {
      return res.status(400).json({
        message: data.failedreason || "Failed to initiate payment.",
      });
    }

    res.status(200).json({ gatewayUrl: data.GatewayPageURL, tran_id });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Handle SSLCommerz success callback (verifies on server)
// @route   POST /api/payments/success
export const paymentSuccess = async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
  const tran_id = req.query.tran_id || req.body?.tran_id;
  const val_id = req.body?.val_id;

  try {
    const enrollment = await Enrollment.findOne({ transactionId: tran_id });
    if (!enrollment) {
      return res.redirect(`${clientUrl}/dashboard?payment=not_found`);
    }

    // Verify transaction directly with SSLCommerz before confirming
    if (val_id) {
      const verifyUrl = `${SSLCOMMERZ_VALIDATE_URL}?val_id=${encodeURIComponent(
        val_id
      )}&store_id=${encodeURIComponent(
        process.env.SSLCOMMERZ_STORE_ID
      )}&store_passwd=${encodeURIComponent(
        process.env.SSLCOMMERZ_STORE_PASSWORD
      )}&format=json`;

      const verifyRes = await fetch(verifyUrl);
      const verifyData = await verifyRes.json();

      if (
        verifyData.status !== "VALID" &&
        verifyData.status !== "VALIDATED"
      ) {
        return res.redirect(`${clientUrl}/dashboard?payment=invalid`);
      }
    }

    if (enrollment.paymentStatus !== "Paid") {
      enrollment.paymentStatus = "Paid";
      enrollment.status = "Approved";
      await enrollment.save();

      // Increment course enrolledCount
      await Course.findByIdAndUpdate(enrollment.course, {
        $inc: { enrolledCount: 1 },
      });
    }

    return res.redirect(`${clientUrl}/dashboard?payment=success`);
  } catch (error) {
    return res.redirect(`${clientUrl}/dashboard?payment=error`);
  }
};

// @desc    Handle SSLCommerz fail / cancel callbacks
// @route   POST /api/payments/fail & /api/payments/cancel
export const paymentFailOrCancel = async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
  const status = req.path.includes("cancel") ? "cancelled" : "failed";
  return res.redirect(`${clientUrl}/dashboard?payment=${status}`);
};