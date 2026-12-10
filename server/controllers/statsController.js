import mongoose from "mongoose";
import Track from "../models/Track.js";
import Feedback from "../models/Feedback.js";
import SmartPlaylist from "../models/SmartPlaylist.js";
import PlayHistory from "../models/PlayHistory.js";
import asyncHandler from "../utils/asyncHandler.js";

// Plays grouped by a field of the song (mood, language or genre) using $lookup
const playsBy = (userId, field) =>
  PlayHistory.aggregate([
    { $match: { user: userId } },
    { $lookup: { from: "tracks", localField: "track", foreignField: "_id", as: "t" } },
    { $unwind: "$t" },
    { $group: { _id: `$t.${field}`, plays: { $sum: 1 } } },
    { $sort: { plays: -1, _id: 1 } },
    { $project: { _id: 0, name: "$_id", plays: 1 } },
  ]);

// GET /api/stats -> the logged in user's listening dashboard
export const getStats = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(String(req.user._id));
  // Days are counted in Indian time (change TIMEZONE in .env if needed)
  const TZ = process.env.TIMEZONE || "Asia/Kolkata";
  const dayKey = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // YYYY-MM-DD
  const DAY = 24 * 60 * 60 * 1000;
  const weekAgo = new Date(Date.now() - 7 * DAY);

  const [plays, uniqueSongs, byMood, byLanguage, byGenre, top, topArtists, daily, feedbackAgg, playlists] = await Promise.all([
    PlayHistory.countDocuments({ user: userId }),
    PlayHistory.distinct("track", { user: userId }),
    playsBy(userId, "mood"),
    playsBy(userId, "language"),
    playsBy(userId, "genre"),
    PlayHistory.aggregate([
      { $match: { user: userId } },
      { $group: { _id: "$track", plays: { $sum: 1 } } },
      { $sort: { plays: -1 } },
      { $limit: 5 },
      { $lookup: { from: "tracks", localField: "_id", foreignField: "_id", as: "track" } },
      { $unwind: "$track" },
    ]),
    PlayHistory.aggregate([
      { $match: { user: userId } },
      { $lookup: { from: "tracks", localField: "track", foreignField: "_id", as: "t" } },
      { $unwind: "$t" },
      { $group: { _id: { $arrayElemAt: ["$t.artists", 0] }, plays: { $sum: 1 }, cover: { $first: "$t.cover" } } },
      { $sort: { plays: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, name: "$_id", plays: 1, cover: 1 } },
    ]),
    PlayHistory.aggregate([
      { $match: { user: userId, playedAt: { $gte: weekAgo } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$playedAt", timezone: TZ } }, plays: { $sum: 1 } } },
    ]),
    Feedback.aggregate([{ $match: { user: userId } }, { $group: { _id: "$type", count: { $sum: 1 } } }]),
    SmartPlaylist.countDocuments({ owner: userId }),
  ]);

  // Fill in all 7 days, including days with no plays
  const dayMap = Object.fromEntries(daily.map((d) => [d._id, d.plays]));
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * DAY);
    const key = dayKey(d);
    return { day: d.toLocaleDateString("en-IN", { weekday: "short", timeZone: TZ }), date: key, plays: dayMap[key] || 0 };
  });

  const fb = Object.fromEntries(feedbackAgg.map((f) => [f._id, f.count]));
  res.json({
    totals: {
      plays,
      uniqueSongs: uniqueSongs.length,
      minutes: Math.round((plays * 30) / 60), // previews are 30 seconds long
      liked: fb.like || 0,
      disliked: fb.dislike || 0,
      hidden: fb.hide || 0,
      playlists,
      catalogue: await Track.countDocuments(),
    },
    byMood,
    byLanguage,
    byGenre,
    topTracks: top.map((t) => ({ ...t.track, myPlays: t.plays })),
    topArtists,
    last7,
  });
});

// GET /api/history -> recently played songs for the logged in user
export const getHistory = asyncHandler(async (req, res) => {
  const limit = Math.min(50, parseInt(req.query.limit) || 20);
  const rows = await PlayHistory.find({ user: req.user._id }).sort({ playedAt: -1 }).limit(limit * 3).populate("track").lean();
  const seen = new Set();
  const list = [];
  for (const r of rows) {
    if (!r.track || seen.has(String(r.track._id))) continue;
    seen.add(String(r.track._id));
    list.push({ ...r.track, playedAt: r.playedAt });
    if (list.length === limit) break;
  }
  res.json(list);
});
