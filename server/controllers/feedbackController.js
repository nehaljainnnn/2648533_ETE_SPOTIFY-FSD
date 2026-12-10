import Feedback from "../models/Feedback.js";
import Track from "../models/Track.js";
import asyncHandler from "../utils/asyncHandler.js";

const shape = (f) => ({ trackId: f.track?._id || f.track, type: f.type, track: f.track?._id ? f.track : undefined });

// GET /api/feedback?type=like
export const getFeedback = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.type) filter.type = req.query.type;
  const list = await Feedback.find(filter).sort({ updatedAt: -1 }).populate("track").lean();
  res.json(list.filter((f) => f.track).map(shape));
});

// POST /api/feedback  body: { trackId, type }
export const setFeedback = asyncHandler(async (req, res) => {
  const { trackId, type } = req.body;
  if (!["like", "dislike", "hide"].includes(type)) return res.status(400).json({ message: "type must be like, dislike or hide" });
  if (!(await Track.exists({ _id: trackId }))) return res.status(404).json({ message: "Song not found" });
  const saved = await Feedback.findOneAndUpdate(
    { user: req.user._id, track: trackId },
    { user: req.user._id, track: trackId, type },
    { upsert: true, new: true, runValidators: true }
  ).lean();
  res.status(201).json(shape(saved));
});

// DELETE /api/feedback/:trackId
export const removeFeedback = asyncHandler(async (req, res) => {
  const removed = await Feedback.findOneAndDelete({ user: req.user._id, track: req.params.trackId });
  if (!removed) return res.status(404).json({ message: "No feedback saved for this song" });
  res.json({ message: "Feedback removed", trackId: req.params.trackId });
});
