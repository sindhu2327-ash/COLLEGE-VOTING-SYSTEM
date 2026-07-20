import mongoose from "mongoose";
import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";
import Student from "../models/Student.js";
import Vote from "../models/Vote.js";
import asyncHandler from "../middleware/asyncHandler.js";

// @desc    Cast a vote for one position within an election
// @route   POST /api/votes
// @access  Private/Student
// A student may cast one vote per POSITION within an election — so in an
// election with President, Secretary and Treasurer races, a student votes
// up to three times (once per position), never twice for the same position.
export const castVote = asyncHandler(async (req, res) => {
  const { electionId, candidateId } = req.body;
  const studentId = req.user._id;

  const election = await Election.findById(electionId);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });

  election.refreshStatus();
  if (election.status !== "active") {
    return res.status(400).json({ success: false, message: "This election is not currently active" });
  }

  const candidate = await Candidate.findById(candidateId);
  if (!candidate || candidate.election.toString() !== electionId) {
    return res.status(400).json({ success: false, message: "Invalid candidate for this election" });
  }

  const position = candidate.position;
  const ballotKey = Student.ballotKey(electionId, position);

  // Re-fetch student fresh (not from req.user cache) to avoid a race where
  // two simultaneous requests both see "not yet voted" for this position.
  const student = await Student.findById(studentId);
  if (student.hasVotedFor(electionId, position)) {
    return res.status(400).json({ success: false, message: `You have already voted for ${position} in this election` });
  }

  const session = await mongoose.startSession();
  let receipt;
  try {
    await session.withTransaction(async () => {
      // Mark this (election, position) pair as voted FIRST — this is the
      // source of truth preventing double voting. An atomic conditional
      // update means concurrent requests can't both pass the check above
      // and both write for the same position.
      const updateResult = await Student.updateOne(
        { _id: studentId, votedBallots: { $ne: ballotKey } },
        { $push: { votedBallots: ballotKey } },
        { session }
      );

      if (updateResult.modifiedCount === 0) {
        throw new Error("ALREADY_VOTED");
      }

      receipt = Vote.generateReceipt();
      await Vote.create(
        [
          {
            election: electionId,
            candidate: candidateId,
            position,
            voteReceipt: receipt,
          },
        ],
        { session }
      );

      await Candidate.updateOne({ _id: candidateId }, { $inc: { voteCount: 1 } }, { session });
    });
  } catch (err) {
    if (err.message === "ALREADY_VOTED") {
      return res.status(400).json({ success: false, message: `You have already voted for ${position} in this election` });
    }
    throw err;
  } finally {
    session.endSession();
  }

  res.status(201).json({
    success: true,
    message: `Your vote for ${position} has been cast successfully`,
    position,
    receipt,
  });
});

// @desc    Get which positions the current student has already voted for in an
//          election, plus the full list of contested positions so the UI knows
//          what's left to vote on.
// @route   GET /api/votes/status/:electionId
// @access  Private/Student
export const getVoteStatus = asyncHandler(async (req, res) => {
  const { electionId } = req.params;

  const [student, allPositions] = await Promise.all([
    Student.findById(req.user._id),
    Candidate.distinct("position", { election: electionId }),
  ]);

  const votedPositions = student.votedPositionsIn(electionId);
  const remainingPositions = allPositions.filter((p) => !votedPositions.includes(p));

  res.json({
    success: true,
    allPositions,
    votedPositions,
    remainingPositions,
    hasVotedAll: allPositions.length > 0 && remainingPositions.length === 0,
  });
});
