import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";
import Student from "../models/Student.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { generateResultsPDF } from "../utils/exportPDF.js";
import { generateResultsExcel } from "../utils/exportExcel.js";

// Groups candidates by position, e.g. { President: [...], Secretary: [...] }
const groupByPosition = (candidates) => {
  return candidates.reduce((acc, c) => {
    const key = c.position;
    if (!acc[key]) acc[key] = [];
    acc[key].push(c);
    return acc;
  }, {});
};

// @desc    Get live/final results for an election
// @route   GET /api/results/:electionId
// @access  Private (Admin always; Student only if published/allowed)
export const getResults = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.electionId);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });
  election.refreshStatus();

  const isAdmin = req.role === "admin" || req.role === "superadmin";

  if (!isAdmin) {
    if (election.status !== "ended") {
      return res.status(403).json({ success: false, message: "Results are not available until the election ends" });
    }
    if (!election.resultsPublished || !election.allowResultsViewAfterEnd) {
      return res.status(403).json({ success: false, message: "Results have not been published yet" });
    }
  }

  const candidates = await Candidate.find({ election: election._id }).sort({ voteCount: -1 });
  const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);
  const grouped = groupByPosition(candidates);

  res.json({
    success: true,
    election: {
      id: election._id,
      title: election.title,
      status: election.status,
      resultsPublished: election.resultsPublished,
    },
    totalVotes,
    results: grouped,
  });
});

// @desc    Export results as PDF
// @route   GET /api/results/:electionId/export/pdf
// @access  Private/Admin
export const exportResultsPDF = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.electionId);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });

  const candidates = await Candidate.find({ election: election._id });
  const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);
  const grouped = groupByPosition(candidates);

  generateResultsPDF(res, election, grouped, totalVotes);
});

// @desc    Export results as Excel
// @route   GET /api/results/:electionId/export/excel
// @access  Private/Admin
export const exportResultsExcel = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.electionId);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });

  const candidates = await Candidate.find({ election: election._id });
  const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);
  const grouped = groupByPosition(candidates);

  await generateResultsExcel(res, election, grouped, totalVotes);
});
