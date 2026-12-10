import mongoose from "mongoose";

const trackSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true }, // full credit, e.g. "Arijit Singh & Jonita Gandhi"
    artists: [{ type: String, index: true }], // split list used for artist pages and rules
    album: { type: String, trim: true, default: "" },
    genre: { type: String, required: true, index: true },
    mood: { type: String, required: true, index: true },
    language: { type: String, required: true, index: true },
    energy: { type: Number, required: true, min: 0, max: 100 },
    year: { type: Number, min: 1900, max: 2100 },
    duration: { type: Number, default: 30 }, // full song length in seconds
    audio: { type: String, required: true }, // 30 second preview URL (iTunes) or local mp3 path
    cover: { type: String, default: "" },
    appleUrl: { type: String, default: "" },
    source: { type: String, enum: ["itunes", "local"], default: "itunes" },
    rank: { type: Number, default: 999 }, // order in the curated chart
    playCount: { type: Number, default: 0 },
    lastPlayed: { type: Date, default: null },
  },
  { timestamps: true }
);

trackSchema.index({ title: 1, artist: 1 }, { unique: true });
trackSchema.index({ mood: 1, energy: -1 });

export default mongoose.model("Track", trackSchema);
