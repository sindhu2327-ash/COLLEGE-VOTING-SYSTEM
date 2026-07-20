import express from "express";
import {
  getCandidates,
  getCandidate,
  createCandidate,
  updateCandidate,
  deleteCandidate,
} from "../controllers/candidateController.js";
import { protect, authorize } from "../middleware/auth.js";
import { candidateCreateRules, validate } from "../middleware/validators.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/", protect, getCandidates);
router.get("/:id", protect, getCandidate);

router.post(
  "/",
  protect,
  authorize("admin", "superadmin"),
  upload.single("photo"),
  candidateCreateRules,
  validate,
  createCandidate
);
router.put(
  "/:id",
  protect,
  authorize("admin", "superadmin"),
  upload.single("photo"),
  updateCandidate
);
router.delete("/:id", protect, authorize("admin", "superadmin"), deleteCandidate);

export default router;
