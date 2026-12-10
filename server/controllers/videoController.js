import Video from "../models/Video.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/videos
export const getVideos = asyncHandler(async (req, res) => {
  res.json(await Video.find().sort({ createdAt: 1 }).lean());
});
