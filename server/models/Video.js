import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    artist: { type: String, required: true },
    description: { type: String, default: "" },
    trackTitle: { type: String, default: "" },
    src: { type: String, required: true },
    poster: { type: String, default: "" },
    duration: { type: Number, default: 0 },
    appleUrl: { type: String, default: "" },
    source: { type: String, enum: ["itunes", "local"], default: "itunes" },
  },
  { timestamps: true }
);

export default mongoose.model("Video", videoSchema);
