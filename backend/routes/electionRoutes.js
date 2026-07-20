import express from "express";
import {
  getElections,
  getElection,
  createElection,
  updateElection,
  deleteElection,
  startElection,
  endElection,
  publishResults,
} from "../controllers/electionController.js";
import { protect, authorize } from "../middleware/auth.js";
import { electionCreateRules, validate } from "../middleware/validators.js";

const router = express.Router();

router.get("/", protect, getElections);
router.get("/:id", protect, getElection);

router.post("/", protect, authorize("admin", "superadmin"), electionCreateRules, validate, createElection);
router.put("/:id", protect, authorize("admin", "superadmin"), updateElection);
router.delete("/:id", protect, authorize("admin", "superadmin"), deleteElection);
router.patch("/:id/start", protect, authorize("admin", "superadmin"), startElection);
router.patch("/:id/end", protect, authorize("admin", "superadmin"), endElection);
router.patch("/:id/publish", protect, authorize("admin", "superadmin"), publishResults);

export default router;
