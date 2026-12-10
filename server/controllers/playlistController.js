import SmartPlaylist from "../models/SmartPlaylist.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildTrackList, getContext, toSummary } from "../utils/playlistBuilder.js";
import { scoreTrack } from "../utils/ruleEngine.js";

const SIX_HOURS = 6 * 60 * 60 * 1000;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const cleanBody = (body) => ({
  name: body.name.trim(),
  description: (body.description || "").trim(),
  tags: [...new Set((body.tags || []).map((t) => t.trim().toLowerCase()).filter(Boolean))],
  mode: body.mode || "quick",
  quick: body.mode === "quick" ? body.quick || null : null,
  matchType: body.matchType || "all",
  rules: body.rules.map(({ field, op, value }) => ({ field, op, value })),
  limit: Number(body.limit) || 25,
  sortBy: body.sortBy || "best",
  coverStyle: body.coverStyle || "mosaic",
  autoRefresh: body.autoRefresh !== false,
});

// Sends the playlist with every song, its reasons and its match score
async function sendFull(res, playlist, userId, status = 200) {
  const p = typeof playlist.toObject === "function" ? playlist.toObject() : playlist;
  const ctx = await getContext(userId, p.rules);
  const items = p.tracks.filter(Boolean).map((track) => ({ track, ...scoreTrack(track, p.rules, ctx) }));
  res.status(status).json({ playlist: toSummary(p), items });
}

async function rebuild(playlist, userId) {
  const { items } = await buildTrackList(userId, playlist);
  playlist.tracks = items.map((i) => i.track._id);
  playlist.lastRefreshed = new Date();
  await playlist.save();
  await playlist.populate("tracks");
  return playlist;
}

// POST /api/playlists/preview -> live preview while building (works for guests too)
export const previewPlaylist = asyncHandler(async (req, res) => {
  const { rules, matchType = "all", limit = 25, sortBy = "best" } = req.body;
  res.json(await buildTrackList(req.user?._id, { rules, matchType, limit, sortBy }));
});

// GET /api/playlists?search=&tag=
export const getPlaylists = asyncHandler(async (req, res) => {
  const { search = "", tag } = req.query;
  const filter = { owner: req.user._id };
  if (search.trim()) filter.name = new RegExp(escapeRegex(search.trim()), "i");
  if (tag) filter.tags = tag.toLowerCase();
  const playlists = await SmartPlaylist.find(filter).sort({ updatedAt: -1 }).populate("tracks", "cover duration").lean();
  res.json(playlists.map(toSummary));
});

// GET /api/playlists/:id -> refreshes itself first when auto refresh is on and it is older than 6 hours
export const getPlaylistById = asyncHandler(async (req, res) => {
  let playlist = await SmartPlaylist.findOne({ _id: req.params.id, owner: req.user._id });
  if (!playlist) return res.status(404).json({ message: "SmartMix not found" });
  if (playlist.autoRefresh && Date.now() - new Date(playlist.lastRefreshed).getTime() > SIX_HOURS) {
    playlist = await rebuild(playlist, req.user._id);
  } else {
    await playlist.populate("tracks");
  }
  await sendFull(res, playlist, req.user._id);
});

// POST /api/playlists
export const createPlaylist = asyncHandler(async (req, res) => {
  const data = cleanBody(req.body);
  const { items } = await buildTrackList(req.user._id, data);
  const playlist = await SmartPlaylist.create({ ...data, owner: req.user._id, tracks: items.map((i) => i.track._id), lastRefreshed: new Date() });
  await playlist.populate("tracks");
  await sendFull(res, playlist, req.user._id, 201);
});

// PUT /api/playlists/:id
export const updatePlaylist = asyncHandler(async (req, res) => {
  const playlist = await SmartPlaylist.findOne({ _id: req.params.id, owner: req.user._id });
  if (!playlist) return res.status(404).json({ message: "SmartMix not found" });
  playlist.set(cleanBody(req.body));
  await rebuild(playlist, req.user._id);
  await sendFull(res, playlist, req.user._id);
});

// POST /api/playlists/:id/refresh
export const refreshPlaylist = asyncHandler(async (req, res) => {
  const playlist = await SmartPlaylist.findOne({ _id: req.params.id, owner: req.user._id });
  if (!playlist) return res.status(404).json({ message: "SmartMix not found" });
  await rebuild(playlist, req.user._id);
  await sendFull(res, playlist, req.user._id);
});

// POST /api/playlists/:id/duplicate
export const duplicatePlaylist = asyncHandler(async (req, res) => {
  const original = await SmartPlaylist.findOne({ _id: req.params.id, owner: req.user._id }).lean();
  if (!original) return res.status(404).json({ message: "SmartMix not found" });
  const { _id, createdAt, updatedAt, __v, ...rest } = original;
  const copy = await SmartPlaylist.create({ ...rest, name: `${original.name} (copy)`.slice(0, 60) });
  res.status(201).json(toSummary(copy));
});

// DELETE /api/playlists/:id
export const deletePlaylist = asyncHandler(async (req, res) => {
  const playlist = await SmartPlaylist.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!playlist) return res.status(404).json({ message: "SmartMix not found" });
  res.json({ message: `"${playlist.name}" was deleted`, id: playlist._id });
});
