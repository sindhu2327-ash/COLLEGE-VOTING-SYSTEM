import Student from "../models/Student.js";
import Candidate from "../models/Candidate.js";
import Election from "../models/Election.js";
import Vote from "../models/Vote.js";
import asyncHandler from "../middleware/asyncHandler.js";

// @desc    Admin dashboard summary stats
// @route   GET /api/dashboard/admin
// @access  Private/Admin
export const getAdminDashboard = asyncHandler(async (req, res) => {
  const elections = await Election.find();
  await Promise.all(
    elections.map(async (e) => {
      const prev = e.status;
      e.refreshStatus();
      if (prev !== e.status) await e.save();
    })
  );

  const [totalStudents, totalCandidates, totalVotes, activeElections] = await Promise.all([
    Student.countDocuments(),
    Candidate.countDocuments(),
    Vote.countDocuments(),
    Election.countDocuments({ status: "active" }),
  ]);

  const votingPercentage =
    totalStudents === 0
      ? 0
      : Math.round(
          ((await Student.countDocuments({ votedBallots: { $exists: true, $ne: [] } })) /
            totalStudents) *
            100
        );

  // Votes per election, for chart display
  const votesPerElection = await Vote.aggregate([
    { $group: { _id: "$election", count: { $sum: 1 } } },
    {
      $lookup: {
        from: "elections",
        localField: "_id",
        foreignField: "_id",
        as: "election",
      },
    },
    { $unwind: "$election" },
    { $project: { title: "$election.title", count: 1, _id: 0 } },
  ]);

  // Department-wise student distribution, for chart display
  const studentsByDepartment = await Student.aggregate([
    { $group: { _id: "$department", count: { $sum: 1 } } },
    { $project: { department: "$_id", count: 1, _id: 0 } },
  ]);

  const recentElections = await Election.find().sort({ createdAt: -1 }).limit(5);

  res.json({
    success: true,
    stats: {
      totalStudents,
      totalCandidates,
      totalVotes,
      activeElections,
      totalElections: elections.length,
      votingPercentage,
    },
    charts: { votesPerElection, studentsByDepartment },
    recentElections,
  });
});

// @desc    Student dashboard summary
// @route   GET /api/dashboard/student
// @access  Private/Student
export const getStudentDashboard = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.user._id);

  const elections = await Election.find().sort({ startDate: -1 });
  await Promise.all(
    elections.map(async (e) => {
      const prev = e.status;
      e.refreshStatus();
      if (prev !== e.status) await e.save();
    })
  );

  // Distinct positions contested in each election, so we can tell whether a
  // student has completed voting for every race (not just cast at least one vote).
  const positionsByElection = await Candidate.aggregate([
    { $match: { election: { $in: elections.map((e) => e._id) } } },
    { $group: { _id: "$election", positions: { $addToSet: "$position" } } },
  ]);
  const positionsMap = new Map(positionsByElection.map((p) => [p._id.toString(), p.positions]));

  const electionData = elections.map((e) => {
    const allPositions = positionsMap.get(e._id.toString()) || [];
    const votedPositions = student.votedPositionsIn(e._id);
    const remaining = allPositions.filter((p) => !votedPositions.includes(p));

    return {
      id: e._id,
      title: e.title,
      description: e.description,
      status: e.status,
      startDate: e.startDate,
      endDate: e.endDate,
      resultsPublished: e.resultsPublished,
      totalPositions: allPositions.length,
      votedPositionsCount: votedPositions.length,
      hasVoted: allPositions.length > 0 && remaining.length === 0,
    };
  });

  res.json({
    success: true,
    student: {
      name: student.name,
      usn: student.usn,
      department: student.department,
      yearSemester: student.yearSemester,
    },
    elections: electionData,
  });
});
