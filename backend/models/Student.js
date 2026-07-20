import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const studentSchema = new mongoose.Schema(
  {
    usn: {
      type: String,
      required: [true, "USN / Student ID is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    department: { type: String, required: true, trim: true },
    yearSemester: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    // Tracks which (election, position) pairs this student has already voted for,
    // as composite strings "electionId::position" — never the candidate they chose,
    // which stays anonymous in the Vote collection. Position-level (not just
    // election-level) tracking lets a student vote once for President AND once
    // for Secretary within the same election.
    votedBallots: [{ type: String }],
    mustChangePassword: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

studentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

studentSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Builds the composite key used in votedBallots
studentSchema.statics.ballotKey = (electionId, position) => `${electionId}::${position}`;

studentSchema.methods.hasVotedFor = function (electionId, position) {
  return this.votedBallots.includes(this.constructor.ballotKey(electionId, position));
};

// Returns just the position names this student has already voted for within one election
studentSchema.methods.votedPositionsIn = function (electionId) {
  const prefix = `${electionId}::`;
  return this.votedBallots
    .filter((key) => key.startsWith(prefix))
    .map((key) => key.slice(prefix.length));
};

export default mongoose.model("Student", studentSchema);
