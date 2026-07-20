import mongoose from "mongoose";

const electionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["upcoming", "active", "ended"],
      default: "upcoming",
    },
    resultsPublished: { type: Boolean, default: false },
    // Whether students may view results once the election has ended
    allowResultsViewAfterEnd: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

electionSchema.pre("validate", function (next) {
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    return next(new Error("End date must be after start date"));
  }
  next();
});

// Recomputes status based on current time; called by a lightweight
// middleware/cron-style check on read so elections auto-close without a job runner.
electionSchema.methods.refreshStatus = function () {
  const now = new Date();
  if (this.status !== "ended") {
    if (now < this.startDate) this.status = "upcoming";
    else if (now >= this.startDate && now < this.endDate) this.status = "active";
    else if (now >= this.endDate) this.status = "ended";
  }
  return this.status;
};

export default mongoose.model("Election", electionSchema);
