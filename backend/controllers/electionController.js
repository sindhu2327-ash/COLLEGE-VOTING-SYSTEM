import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";
import Vote from "../models/Vote.js";
import asyncHandler from "../middleware/asyncHandler.js";

// Refreshes and persists status for a single election document
const syncStatus = async (election) => {
  const prev = election.status;
  election.refreshStatus();
  if (prev !== election.status) await election.save();
  return election;
};

// @desc    Get all elections
// @route   GET /api/elections
// @access  Private
export const getElections = asyncHandler(async (req, res) => {
  const elections = await Election.find().sort({ createdAt: -1 });
  await Promise.all(elections.map(syncStatus));
  res.json({ success: true, count: elections.length, elections });
});

// @desc    Get single election
// @route   GET /api/elections/:id
// @access  Private
export const getElection = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });
  await syncStatus(election);
  res.json({ success: true, election });
});

// @desc    Create election
// @route   POST /api/elections
// @access  Private/Admin
export const createElection = asyncHandler(async (req, res) => {
  const { title, description, startDate, endDate } = req.body;
  const election = await Election.create({
    title,
    description,
    startDate,
    endDate,
    createdBy: req.user._id,
  });
  await syncStatus(election);
  res.status(201).json({ success: true, election });
});

// @desc    Update election
// @route   PUT /api/elections/:id
// @access  Private/Admin
export const updateElection = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });

  const { title, description, startDate, endDate, allowResultsViewAfterEnd } = req.body;
  if (title !== undefined) election.title = title;
  if (description !== undefined) election.description = description;
  if (startDate !== undefined) election.startDate = startDate;
  if (endDate !== undefined) election.endDate = endDate;
  if (allowResultsViewAfterEnd !== undefined) election.allowResultsViewAfterEnd = allowResultsViewAfterEnd;

  await election.save();
  await syncStatus(election);
  res.json({ success: true, election });
});

// @desc    Delete election (and its candidates + votes)
// @route   DELETE /api/elections/:id
// @access  Private/Admin
export const deleteElection = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });

  await Promise.all([
    Candidate.deleteMany({ election: election._id }),
    Vote.deleteMany({ election: election._id }),
    election.deleteOne(),
  ]);

  res.json({ success: true, message: "Election and related data removed" });
});

// @desc    Manually start an election immediately
// @route   PATCH /api/elections/:id/start
// @access  Private/Admin
export const startElection = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });

  election.startDate = new Date();
  election.status = "active";
  await election.save();

  res.json({ success: true, election });
});

// @desc    Manually end an election immediately
// @route   PATCH /api/elections/:id/end
// @access  Private/Admin
export const endElection = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });

  election.endDate = new Date();
  election.status = "ended";
  await election.save();

  res.json({ success: true, election });
});

// @desc    Publish final results for an election
// @route   PATCH /api/elections/:id/publish
// @access  Private/Admin
export const publishResults = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });
  if (election.status !== "ended") {
    return res.status(400).json({ success: false, message: "Election must be ended before publishing results" });
  }

  election.resultsPublished = true;
  await election.save();

  res.json({ success: true, election });
});
