import Track from "../models/Track.js";
import PlayHistory from "../models/PlayHistory.js";
import asyncHandler from "../utils/asyncHandler.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/tracks?search=&genre=&mood=&language=&artist=&sort=&page=&limit=
export const getTracks = asyncHandler(async (req, res) => {
  const { search = "", genre, mood, language, artist, sort = "trending" } = req.query;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(req.query.limit) || 20));

  const filter = {};
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: rx }, { artist: rx }, { album: rx }];
  }
  if (genre) filter.genre = genre;
  if (mood) filter.mood = mood;
  if (language) filter.language = language;
  if (artist) filter.artist = new RegExp(escapeRegex(artist), "i");

  const sortBy = {
    trending: { rank: 1 },
    title: { title: 1 },
    newest: { year: -1, rank: 1 },
    oldest: { year: 1, rank: 1 },
    popular: { playCount: -1, rank: 1 },
    energy: { energy: -1 },
  };

  const [tracks, total] = await Promise.all([
    Track.find(filter).sort(sortBy[sort] || sortBy.trending).skip((page - 1) * limit).limit(limit).lean(),
    Track.countDocuments(filter),
  ]);
  res.json({ tracks, total, page, pages: Math.ceil(total / limit) || 1 });
});

// GET /api/tracks/meta -> genres, moods, languages and artists with song counts and a cover
export const getMeta = asyncHandler(async (req, res) => {
  const group = (field) => [
    { $sort: { rank: 1 } },
    { $group: { _id: `$${field}`, count: { $sum: 1 }, cover: { $first: "$cover" } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, name: "$_id", count: 1, cover: 1 } },
  ];
  const [moods, genres, languages, artists, years] = await Promise.all([
    Track.aggregate(group("mood")),
    Track.aggregate(group("genre")),
    Track.aggregate(group("language")),
    Track.aggregate([{ $sort: { rank: 1 } }, { $unwind: "$artists" }, ...group("artists").slice(1)]),
    Track.aggregate([{ $group: { _id: null, min: { $min: "$year" }, max: { $max: "$year" } } }]),
  ]);
  res.json({ moods, genres, languages, artists, yearRange: years[0] ? [years[0].min, years[0].max] : [1950, 2026] });
});

// GET /api/tracks/trending?limit=10 -> most played, then the curated chart order
export const getTrending = asyncHandler(async (req, res) => {
  const limit = Math.min(30, parseInt(req.query.limit) || 10);
  res.json(await Track.find().sort({ playCount: -1, rank: 1 }).limit(limit).lean());
});

// GET /api/tracks/:id
export const getTrackById = asyncHandler(async (req, res) => {
  const track = await Track.findById(req.params.id).lean();
  if (!track) return res.status(404).json({ message: "Song not found" });
  res.json(track);
});

// PATCH /api/tracks/:id/play -> counts a play; also saves it to the user's history when logged in
export const markPlayed = asyncHandler(async (req, res) => {
  const track = await Track.findByIdAndUpdate(
    req.params.id,
    { $inc: { playCount: 1 }, $set: { lastPlayed: new Date() } },
    { new: true }
  ).lean();
  if (!track) return res.status(404).json({ message: "Song not found" });
  if (req.user) await PlayHistory.create({ user: req.user._id, track: track._id });
  res.json(track);
});
