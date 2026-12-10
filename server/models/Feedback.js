import mongoose from "mongoose";

// A user's reaction to a song: like, dislike or hide. One record per user per song.
const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    track: { type: mongoose.Schema.Types.ObjectId, ref: "Track", required: true },
    type: { type: String, enum: ["like", "dislike", "hide"], required: true },
  },
  { timestamps: true }
);

feedbackSchema.index({ user: 1, track: 1 }, { unique: true });

export default mongoose.model("Feedback", feedbackSchema);
