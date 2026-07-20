import express from "express";
import { castVote, getVoteStatus } from "../controllers/voteController.js";
import { protect, authorize } from "../middleware/auth.js";
import { voteRules, validate } from "../middleware/validators.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

// Extra throttle on the vote endpoint itself, independent of login throttling
const voteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { success: false, message: "Too many voting attempts. Please slow down." },
});

router.post("/", protect, authorize("student"), voteLimiter, voteRules, validate, castVote);
router.get("/status/:electionId", protect, authorize("student"), getVoteStatus);

export default router;
