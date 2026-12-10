// Offline demo mode.
// When the Express server cannot be reached (for example on GitHub Pages without a backend),
// the app keeps working: songs come from src/data/catalog.json and everything else is saved in localStorage.
// Every function returns the same JSON shape as the real API.
import catalogData from "../data/catalog.json";
import videosData from "../data/videos.json";
import { scoreTrack, matchTrack, quickToRules, TEMPLATES, DAY_MS } from "../utils/ruleEngine.js";

const KEYS = {
  users: "smartmix_users",
  playlists: "smartmix_playlists",
  feedback: "smartmix_feedback",
  history: "smartmix_history",
  plays: "smartmix_plays",
  token: "smartmix_token",
};

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
};
const fail = (status, message, field) => {
  throw Object.assign(new Error(message), { status, field });
};
const newId = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

async function hash(text) {
  const data = new TextEncoder().encode(`smartmix:${text}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ---- users ----
function currentUser() {
  let token = null;
  try {
    token = localStorage.getItem(KEYS.token);
  } catch {
    /* ignore */
  }
  if (!token || !token.startsWith("local:")) return null;
  return read(KEYS.users, []).find((u) => u._id === token.slice(6)) || null;
}
const requireUser = () => currentUser() || fail(401, "Please log in to continue");
const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, favouriteLanguages: u.favouriteLanguages || [], createdAt: u.createdAt });

// ---- songs ----
function allTracks() {
  const plays = read(KEYS.plays, {});
  return catalogData.map((t) => ({ ...t, ...(plays[t._id] || {}) }));
}
const findTrack = (id) => allTracks().find((t) => t._id === id);

function contextFor(user, rules = []) {
  const ctx = { likedIds: new Set(), blockedIds: new Set(), playedWithin: {} };
  if (!user) return ctx;
  const fb = read(KEYS.feedback, {})[user._id] || {};
  Object.entries(fb).forEach(([id, type]) => (type === "like" ? ctx.likedIds.add(id) : ctx.blockedIds.add(id)));
  const history = read(KEYS.history, []).filter((h) => h.user === user._id);
  for (const r of rules) {
    if (r.field === "notPlayedDays") {
      const since = Date.now() - Number(r.value) * DAY_MS;
      ctx.playedWithin[r.value] = new Set(history.filter((h) => new Date(h.playedAt).getTime() >= since).map((h) => h.track));
    }
  }
  return ctx;
}

function sortItems(items, sortBy) {
  const s = {
    best: (a, b) => b.score - a.score || Number(b.liked) - Number(a.liked) || a.track.rank - b.track.rank,
    newest: (a, b) => (b.track.year || 0) - (a.track.year || 0),
    popular: (a, b) => (b.track.playCount || 0) - (a.track.playCount || 0) || a.track.rank - b.track.rank,
    energy: (a, b) => b.track.energy - a.track.energy,
  };
  if (sortBy === "shuffle") return items.sort(() => Math.random() - 0.5);
  return items.sort(s[sortBy] || s.best);
}

function buildList(user, { rules, matchType = "all", limit = 25, sortBy = "best" }) {
  const ctx = contextFor(user, rules);
  const pool = allTracks().filter((t) => !ctx.blockedIds.has(t._id));
  const score = (t) => ({ track: t, ...scoreTrack(t, rules, ctx) });
  const items = sortItems(pool.filter((t) => matchTrack(t, rules, matchType, ctx)).map(score), sortBy);
  let closest = [];
  if (!items.length && matchType === "all" && rules.length > 1) {
    closest = sortItems(pool.filter((t) => matchTrack(t, rules, "any", ctx)).map(score), "best").slice(0, 10);
  }
  return { items: items.slice(0, Number(limit)), total: items.length, closest };
}

// ---- SmartMixes ----
const myPlaylists = (user) => read(KEYS.playlists, []).filter((p) => p.owner === user._id);
function summary(p) {
  const tracks = p.trackIds.map(findTrack).filter(Boolean);
  const { trackIds, owner, ...rest } = p;
  return { ...rest, trackCount: tracks.length, totalSeconds: tracks.reduce((s, t) => s + (t.duration || 0), 0), covers: tracks.slice(0, 4).map((t) => t.cover) };
}
function full(p, user) {
  const ctx = contextFor(user, p.rules);
  const items = p.trackIds.map(findTrack).filter(Boolean).map((track) => ({ track, ...scoreTrack(track, p.rules, ctx) }));
  return { playlist: summary(p), items };
}
function savePlaylist(p) {
  const all = read(KEYS.playlists, []);
  const i = all.findIndex((x) => x._id === p._id);
  if (i >= 0) all[i] = p;
  else all.unshift(p);
  write(KEYS.playlists, all);
}
function cleanBody(body) {
  return {
    name: body.name.trim(),
    description: (body.description || "").trim(),
    tags: [...new Set((body.tags || []).map((t) => t.toLowerCase()))],
    mode: body.mode || "quick",
    quick: body.mode === "quick" ? body.quick : null,
    matchType: body.matchType || "all",
    rules: body.rules,
    limit: Number(body.limit) || 25,
    sortBy: body.sortBy || "best",
    coverStyle: body.coverStyle || "mosaic",
    autoRefresh: body.autoRefresh !== false,
  };
}
function getMine(user, id) {
  return myPlaylists(user).find((x) => x._id === id) || fail(404, "SmartMix not found");
}

function starterMixes(user) {
  const now = new Date().toISOString();
  for (const id of ["party", "romantic"]) {
    const t = TEMPLATES.find((x) => x.id === id);
    const rules = quickToRules(t.quick);
    savePlaylist({
      _id: newId("local-p"), owner: user._id, name: t.name, description: t.description, tags: t.tags, mode: "quick", quick: t.quick,
      matchType: "all", rules, limit: 25, sortBy: t.sortBy, coverStyle: t.coverStyle, autoRefresh: true,
      trackIds: buildList(user, { rules, sortBy: t.sortBy }).items.map((x) => x.track._id), createdAt: now, updatedAt: now, lastRefreshed: now,
    });
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const strong = (p) => typeof p === "string" && p.length >= 6 && /[A-Za-z]/.test(p) && /\d/.test(p);

export const local = {
  // ---- auth ----
  async register({ name, email, password }) {
    if (!name || name.trim().length < 2) fail(400, "Name must be 2 to 40 characters", "name");
    if (!EMAIL.test(email || "")) fail(400, "Enter a valid email address", "email");
    if (!strong(password)) fail(400, "Password needs at least 6 characters with a letter and a number", "password");
    const users = read(KEYS.users, []);
    if (users.some((u) => u.email === email.toLowerCase().trim())) fail(409, "An account with this email already exists", "email");
    const user = { _id: newId("local-u"), name: name.trim(), email: email.toLowerCase().trim(), password: await hash(password), favouriteLanguages: [], createdAt: new Date().toISOString() };
    write(KEYS.users, [...users, user]);
    starterMixes(user);
    return { token: `local:${user._id}`, user: publicUser(user) };
  },
  async login({ email, password }) {
    const user = read(KEYS.users, []).find((u) => u.email === String(email).toLowerCase().trim());
    if (!user || user.password !== (await hash(password))) fail(401, "Wrong email or password");
    return { token: `local:${user._id}`, user: publicUser(user) };
  },
  me() {
    return { user: publicUser(requireUser()) };
  },
  updateMe({ name, favouriteLanguages = [] }) {
    const me = requireUser();
    if (!name || name.trim().length < 2) fail(400, "Name must be 2 to 40 characters", "name");
    const users = read(KEYS.users, []).map((u) => (u._id === me._id ? { ...u, name: name.trim(), favouriteLanguages } : u));
    write(KEYS.users, users);
    return { user: publicUser(users.find((u) => u._id === me._id)) };
  },
  async changePassword({ currentPassword, newPassword }) {
    const me = requireUser();
    if (me.password !== (await hash(currentPassword))) fail(400, "Current password is wrong", "currentPassword");
    if (!strong(newPassword)) fail(400, "New password needs at least 6 characters with a letter and a number", "newPassword");
    const pw = await hash(newPassword);
    write(KEYS.users, read(KEYS.users, []).map((u) => (u._id === me._id ? { ...u, password: pw } : u)));
    return { message: "Password changed" };
  },
  deleteMe() {
    const me = requireUser();
    write(KEYS.users, read(KEYS.users, []).filter((u) => u._id !== me._id));
    write(KEYS.playlists, read(KEYS.playlists, []).filter((p) => p.owner !== me._id));
    const fb = read(KEYS.feedback, {});
    delete fb[me._id];
    write(KEYS.feedback, fb);
    write(KEYS.history, read(KEYS.history, []).filter((h) => h.user !== me._id));
    return { message: "Your account was deleted" };
  },

  // ---- songs ----
  getTracks({ search = "", genre, mood, language, artist, sort = "trending", page = 1, limit = 20 } = {}) {
    const q = search.trim().toLowerCase();
    const a = (artist || "").toLowerCase();
    let list = allTracks().filter(
      (t) =>
        (!q || [t.title, t.artist, t.album].some((x) => (x || "").toLowerCase().includes(q))) &&
        (!genre || t.genre === genre) &&
        (!mood || t.mood === mood) &&
        (!language || t.language === language) &&
        (!a || t.artist.toLowerCase().includes(a))
    );
    const sorters = {
      trending: (x, y) => x.rank - y.rank,
      title: (x, y) => x.title.localeCompare(y.title),
      newest: (x, y) => (y.year || 0) - (x.year || 0),
      oldest: (x, y) => (x.year || 0) - (y.year || 0),
      popular: (x, y) => (y.playCount || 0) - (x.playCount || 0) || x.rank - y.rank,
      energy: (x, y) => y.energy - x.energy,
    };
    list.sort(sorters[sort] || sorters.trending);
    const total = list.length;
    list = list.slice((page - 1) * limit, page * limit);
    return { tracks: list, total, page, pages: Math.ceil(total / limit) || 1 };
  },
  getMeta() {
    const tracks = allTracks().sort((x, y) => x.rank - y.rank);
    const group = (getKeys) => {
      const map = new Map();
      for (const t of tracks) {
        for (const k of getKeys(t)) {
          if (!map.has(k)) map.set(k, { name: k, count: 0, cover: t.cover });
          map.get(k).count++;
        }
      }
      return [...map.values()].sort((x, y) => y.count - x.count || x.name.localeCompare(y.name));
    };
    const years = tracks.map((t) => t.year).filter(Boolean);
    return {
      moods: group((t) => [t.mood]),
      genres: group((t) => [t.genre]),
      languages: group((t) => [t.language]),
      artists: group((t) => (t.artists?.length ? t.artists : [t.artist])),
      yearRange: [Math.min(...years), Math.max(...years)],
    };
  },
  getTrending(limit = 10) {
    return allTracks().sort((x, y) => (y.playCount || 0) - (x.playCount || 0) || x.rank - y.rank).slice(0, limit);
  },
  markPlayed(id) {
    const plays = read(KEYS.plays, {});
    const old = plays[id] || { playCount: 0 };
    plays[id] = { playCount: old.playCount + 1, lastPlayed: new Date().toISOString() };
    write(KEYS.plays, plays);
    const user = currentUser();
    if (user) write(KEYS.history, [...read(KEYS.history, []), { user: user._id, track: id, playedAt: new Date().toISOString() }].slice(-2000));
    return findTrack(id);
  },
  getVideos() {
    return videosData;
  },

  // ---- SmartMix ----
  previewPlaylist(body) {
    return buildList(currentUser(), body);
  },
  getPlaylists({ search = "", tag } = {}) {
    const user = requireUser();
    return myPlaylists(user)
      .filter((p) => (!search || p.name.toLowerCase().includes(search.toLowerCase())) && (!tag || p.tags.includes(tag)))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .map(summary);
  },
  getPlaylist(id) {
    const user = requireUser();
    let p = getMine(user, id);
    if (p.autoRefresh && Date.now() - new Date(p.lastRefreshed).getTime() > 6 * 60 * 60 * 1000) {
      p = { ...p, trackIds: buildList(user, p).items.map((x) => x.track._id), lastRefreshed: new Date().toISOString() };
      savePlaylist(p);
    }
    return full(p, user);
  },
  createPlaylist(body) {
    const user = requireUser();
    const data = cleanBody(body);
    const now = new Date().toISOString();
    const p = { ...data, _id: newId("local-p"), owner: user._id, trackIds: buildList(user, data).items.map((x) => x.track._id), createdAt: now, updatedAt: now, lastRefreshed: now };
    savePlaylist(p);
    return full(p, user);
  },
  updatePlaylist(id, body) {
    const user = requireUser();
    const old = getMine(user, id);
    const data = cleanBody(body);
    const now = new Date().toISOString();
    const p = { ...old, ...data, trackIds: buildList(user, data).items.map((x) => x.track._id), updatedAt: now, lastRefreshed: now };
    savePlaylist(p);
    return full(p, user);
  },
  refreshPlaylist(id) {
    const user = requireUser();
    const old = getMine(user, id);
    const p = { ...old, trackIds: buildList(user, old).items.map((x) => x.track._id), lastRefreshed: new Date().toISOString() };
    savePlaylist(p);
    return full(p, user);
  },
  duplicatePlaylist(id) {
    const user = requireUser();
    const old = getMine(user, id);
    const now = new Date().toISOString();
    const p = { ...old, _id: newId("local-p"), name: `${old.name} (copy)`.slice(0, 60), createdAt: now, updatedAt: now };
    savePlaylist(p);
    return summary(p);
  },
  deletePlaylist(id) {
    const user = requireUser();
    const p = getMine(user, id);
    write(KEYS.playlists, read(KEYS.playlists, []).filter((x) => x._id !== id));
    return { message: `"${p.name}" was deleted`, id };
  },

  // ---- feedback ----
  getFeedback({ type } = {}) {
    const user = requireUser();
    const fb = read(KEYS.feedback, {})[user._id] || {};
    return Object.entries(fb)
      .filter(([, t]) => !type || t === type)
      .map(([trackId, t]) => ({ trackId, type: t, track: findTrack(trackId) }))
      .filter((f) => f.track);
  },
  setFeedback(trackId, type) {
    const user = requireUser();
    const all = read(KEYS.feedback, {});
    all[user._id] = { ...(all[user._id] || {}), [trackId]: type };
    write(KEYS.feedback, all);
    return { trackId, type };
  },
  removeFeedback(trackId) {
    const user = requireUser();
    const all = read(KEYS.feedback, {});
    if (all[user._id]) delete all[user._id][trackId];
    write(KEYS.feedback, all);
    return { message: "Feedback removed", trackId };
  },

  // ---- dashboard ----
  getStats() {
    const user = requireUser();
    const history = read(KEYS.history, []).filter((h) => h.user === user._id);
    const rows = history.map((h) => ({ ...h, t: findTrack(h.track) })).filter((h) => h.t);
    const count = (keyOf) => {
      const m = {};
      rows.forEach((r) => (m[keyOf(r.t)] = (m[keyOf(r.t)] || 0) + 1));
      return Object.entries(m).map(([name, plays]) => ({ name, plays })).sort((a, b) => b.plays - a.plays);
    };
    const perTrack = {};
    rows.forEach((r) => (perTrack[r.track] = (perTrack[r.track] || 0) + 1));
    const topTracks = Object.entries(perTrack).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ ...findTrack(id), myPlays: n }));
    const artistMap = {};
    rows.forEach((r) => {
      const a = r.t.artists?.[0] || r.t.artist;
      artistMap[a] = artistMap[a] || { name: a, plays: 0, cover: r.t.cover };
      artistMap[a].plays++;
    });
    const fb = Object.values(read(KEYS.feedback, {})[user._id] || {});
    // compare calendar days in the browser's own time zone
    const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * DAY_MS);
      const key = dayKey(d);
      return { day: d.toLocaleDateString("en-IN", { weekday: "short" }), date: key, plays: rows.filter((r) => dayKey(new Date(r.playedAt)) === key).length };
    });
    return {
      totals: {
        plays: rows.length,
        uniqueSongs: Object.keys(perTrack).length,
        minutes: Math.round((rows.length * 30) / 60),
        liked: fb.filter((t) => t === "like").length,
        disliked: fb.filter((t) => t === "dislike").length,
        hidden: fb.filter((t) => t === "hide").length,
        playlists: myPlaylists(user).length,
        catalogue: catalogData.length,
      },
      byMood: count((t) => t.mood),
      byLanguage: count((t) => t.language),
      byGenre: count((t) => t.genre),
      topTracks,
      topArtists: Object.values(artistMap).sort((a, b) => b.plays - a.plays).slice(0, 5),
      last7,
    };
  },
  getHistory(limit = 20) {
    const user = requireUser();
    const seen = new Set();
    const list = [];
    for (const h of read(KEYS.history, []).filter((x) => x.user === user._id).reverse()) {
      if (seen.has(h.track)) continue;
      seen.add(h.track);
      const t = findTrack(h.track);
      if (t) list.push({ ...t, playedAt: h.playedAt });
      if (list.length === limit) break;
    }
    return list;
  },
};
