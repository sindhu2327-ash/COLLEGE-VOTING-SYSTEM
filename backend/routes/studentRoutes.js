import express from "express";
import {
  getStudents,
  getStudent,
  createStudent,
  bulkCreateStudents,
  updateStudent,
  deleteStudent,
  toggleStudentActive,
} from "../controllers/studentController.js";
import { protect, authorize } from "../middleware/auth.js";
import { studentCreateRules, validate } from "../middleware/validators.js";

const router = express.Router();

router.use(protect, authorize("admin", "superadmin"));

router.get("/", getStudents);
router.post("/", studentCreateRules, validate, createStudent);
router.post("/bulk", bulkCreateStudents);
router.get("/:id", getStudent);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);
router.patch("/:id/toggle-active", toggleStudentActive);

export default router;
