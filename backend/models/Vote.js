import mongoose from "mongoose";
import crypto from "crypto";

/**
 * Anonymous vote record.
 * We deliberately do NOT store a reference to the student who cast the vote.
 * Instead, at cast-time, the controller records a composite "election::position"
 * key in Student.votedBallots (to enforce one-vote-per-position-per-election)
 * while this collection only stores WHAT was voted for, never WHO voted.
 * A one-way hash (voteReceipt) is returned to the student as a confirmation
 * receipt they can keep, without linking back to their identity.
 */
const voteSchema = new mongoose.Schema(
  {
    election: { type: mongoose.Schema.Types.ObjectId, ref: "Election", required: true },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate", required: true },
    position: { type: String, required: true },
    voteReceipt: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

voteSchema.statics.generateReceipt = function () {
  return crypto.randomBytes(16).toString("hex");
};

export default mongoose.model("Vote", voteSchema);
