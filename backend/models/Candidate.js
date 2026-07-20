import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    election: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    yearSemester: { type: String, required: true, trim: true },
    position: {
      type: String,
      required: true,
      trim: true, // e.g. President, Secretary, Treasurer
    },
    photo: {
      type: String, // stored file path / URL
      default: "",
    },
    symbol: {
      type: String, // election symbol image path / emoji fallback
      default: "",
    },
    manifesto: { type: String, required: true, maxlength: 3000 },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    voteCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

candidateSchema.index({ election: 1, position: 1 });

export default mongoose.model("Candidate", candidateSchema);
