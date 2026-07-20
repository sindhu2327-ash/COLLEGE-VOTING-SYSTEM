import express from "express";
import { adminLogin, studentLogin, getMe, changePassword } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { adminLoginRules, studentLoginRules, changePasswordRules, validate } from "../middleware/validators.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

// Throttle login attempts to slow down brute-force / credential-stuffing attacks
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many login attempts. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/admin/login", loginLimiter, adminLoginRules, validate, adminLogin);
router.post("/student/login", loginLimiter, studentLoginRules, validate, studentLogin);
router.get("/me", protect, getMe);
router.put("/change-password", protect, changePasswordRules, validate, changePassword);

export default router;
