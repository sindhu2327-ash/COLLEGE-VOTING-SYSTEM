import express from "express";
import { getAdminDashboard, getStudentDashboard } from "../controllers/dashboardController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get("/admin", protect, authorize("admin", "superadmin"), getAdminDashboard);
router.get("/student", protect, authorize("student"), getStudentDashboard);

export default router;
