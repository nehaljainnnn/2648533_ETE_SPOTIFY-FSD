import mongoose from "mongoose";

// One row every time a logged in user starts a song. Used for stats and the "not played for" rule.
const playHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  track: { type: mongoose.Schema.Types.ObjectId, ref: "Track", required: true },
  playedAt: { type: Date, default: Date.now },
});

playHistorySchema.index({ user: 1, playedAt: -1 });

export default mongoose.model("PlayHistory", playHistorySchema);
