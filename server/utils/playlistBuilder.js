import Track from "../models/Track.js";
import Feedback from "../models/Feedback.js";
import PlayHistory from "../models/PlayHistory.js";
import { buildQuery, scoreTrack, DAY_MS } from "./ruleEngine.js";

// Everything about the user that the rules need: likes, blocked songs and recent plays
export async function getContext(userId, rules = []) {
  const ctx = { likedIds: new Set(), blockedIds: [], playedWithin: {} };
  if (!userId) return ctx;
  const feedback = await Feedback.find({ user: userId }).lean();
  for (const f of feedback) {
    if (f.type === "like") ctx.likedIds.add(String(f.track));
    else ctx.blockedIds.push(f.track);
  }
  for (const r of rules) {
    if (r.field === "notPlayedDays" && !ctx.playedWithin[r.value]) {
      const since = new Date(Date.now() - Number(r.value) * DAY_MS);
      const ids = await PlayHistory.distinct("track", { user: userId, playedAt: { $gte: since } });
      ctx.playedWithin[r.value] = new Set(ids.map(String));
    }
  }
  return ctx;
}

export function sortItems(items, sortBy = "best") {
  const sorters = {
    best: (a, b) => b.score - a.score || Number(b.liked) - Number(a.liked) || a.track.rank - b.track.rank,
    newest: (a, b) => (b.track.year || 0) - (a.track.year || 0) || b.score - a.score,
    popular: (a, b) => (b.track.playCount || 0) - (a.track.playCount || 0) || a.track.rank - b.track.rank,
    energy: (a, b) => b.track.energy - a.track.energy,
  };
  if (sortBy === "shuffle") {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  return items.sort(sorters[sortBy] || sorters.best);
}

// Finds the songs for a SmartMix. Disliked and hidden songs are always left out.
// When "match all" finds nothing, the closest matches (most rules matched) are returned as well.
export async function buildTrackList(userId, { rules, matchType = "all", limit = 25, sortBy = "best" }) {
  const ctx = await getContext(userId, rules);
  const tracks = await Track.find(buildQuery(rules, matchType, ctx, ctx.blockedIds)).lean();
  const items = sortItems(tracks.map((track) => ({ track, ...scoreTrack(track, rules, ctx) })), sortBy);

  let closest = [];
  if (items.length === 0 && matchType === "all" && rules.length > 1) {
    const near = await Track.find(buildQuery(rules, "any", ctx, ctx.blockedIds)).lean();
    closest = sortItems(near.map((track) => ({ track, ...scoreTrack(track, rules, ctx) })), "best").slice(0, 10);
  }
  return { items: items.slice(0, Number(limit)), total: items.length, closest };
}

// Short form used by lists: name, tags, settings, track count and up to 4 covers
export function toSummary(playlist) {
  const p = typeof playlist.toObject === "function" ? playlist.toObject() : playlist;
  const tracks = (p.tracks || []).filter((t) => t && typeof t === "object");
  return {
    _id: p._id,
    name: p.name,
    description: p.description,
    tags: p.tags,
    mode: p.mode,
    quick: p.quick,
    matchType: p.matchType,
    rules: p.rules,
    limit: p.limit,
    sortBy: p.sortBy,
    coverStyle: p.coverStyle,
    autoRefresh: p.autoRefresh,
    trackCount: tracks.length,
    totalSeconds: tracks.reduce((s, t) => s + (t.duration || 0), 0),
    covers: tracks.slice(0, 4).map((t) => t.cover).filter(Boolean),
    lastRefreshed: p.lastRefreshed,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}
