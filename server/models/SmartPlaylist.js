import mongoose from "mongoose";
import { RULE_FIELDS } from "../utils/ruleEngine.js";

// One rule such as { field: "mood", op: "in", value: ["Romantic", "Chill"] }
const ruleSchema = new mongoose.Schema(
  {
    field: { type: String, required: true, enum: Object.keys(RULE_FIELDS) },
    op: { type: String, required: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const smartPlaylistSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 200, default: "" },
    tags: [{ type: String, trim: true, lowercase: true }],
    mode: { type: String, enum: ["quick", "advanced"], default: "quick" },
    quick: { type: mongoose.Schema.Types.Mixed, default: null }, // saved Quick Build choices, so the form can be reopened
    matchType: { type: String, enum: ["all", "any"], default: "all" },
    rules: {
      type: [ruleSchema],
      validate: { validator: (v) => v.length >= 1 && v.length <= 10, message: "A SmartMix needs 1 to 10 rules" },
    },
    limit: { type: Number, min: 5, max: 50, default: 25 },
    sortBy: { type: String, enum: ["best", "newest", "popular", "energy", "shuffle"], default: "best" },
    coverStyle: { type: String, enum: ["mosaic", "green", "purple", "sunset", "ocean", "rose", "gold"], default: "mosaic" },
    autoRefresh: { type: Boolean, default: true },
    tracks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Track" }],
    lastRefreshed: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

smartPlaylistSchema.index({ owner: 1, tags: 1 });

export default mongoose.model("SmartPlaylist", smartPlaylistSchema);
