import express from "express";
import { getResults, exportResultsPDF, exportResultsExcel } from "../controllers/resultController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get("/:electionId", protect, getResults);
router.get("/:electionId/export/pdf", protect, authorize("admin", "superadmin"), exportResultsPDF);
router.get("/:electionId/export/excel", protect, authorize("admin", "superadmin"), exportResultsExcel);

export default router;
