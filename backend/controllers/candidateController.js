import Candidate from "../models/Candidate.js";
import Election from "../models/Election.js";
import asyncHandler from "../middleware/asyncHandler.js";

// @desc    Get candidates (optionally filtered by election)
// @route   GET /api/candidates?election=<id>
// @access  Private
export const getCandidates = asyncHandler(async (req, res) => {
  const { election } = req.query;
  const query = election ? { election } : {};
  const candidates = await Candidate.find(query).populate("election", "title status");
  res.json({ success: true, count: candidates.length, candidates });
});

// @desc    Get single candidate
// @route   GET /api/candidates/:id
// @access  Private
export const getCandidate = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).populate("election", "title status");
  if (!candidate) return res.status(404).json({ success: false, message: "Candidate not found" });
  res.json({ success: true, candidate });
});

// @desc    Add a candidate
// @route   POST /api/candidates
// @access  Private/Admin
export const createCandidate = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.body.election);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });
  if (election.status === "ended") {
    return res.status(400).json({ success: false, message: "Cannot add candidates to an ended election" });
  }

  const candidateData = { ...req.body };
  if (req.file) {
    candidateData.photo = `/uploads/photos/${req.file.filename}`;
  }

  const candidate = await Candidate.create(candidateData);
  res.status(201).json({ success: true, candidate });
});

// @desc    Update candidate
// @route   PUT /api/candidates/:id
// @access  Private/Admin
export const updateCandidate = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) return res.status(404).json({ success: false, message: "Candidate not found" });

  Object.assign(candidate, req.body);
  if (req.file) {
    candidate.photo = `/uploads/photos/${req.file.filename}`;
  }
  await candidate.save();

  res.json({ success: true, candidate });
});

// @desc    Delete candidate
// @route   DELETE /api/candidates/:id
// @access  Private/Admin
export const deleteCandidate = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findByIdAndDelete(req.params.id);
  if (!candidate) return res.status(404).json({ success: false, message: "Candidate not found" });
  res.json({ success: true, message: "Candidate removed" });
});
