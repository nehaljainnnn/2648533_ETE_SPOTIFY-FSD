// SmartMix rule engine.
// The SAME file is used by the server (server/utils) and the browser (client/src/utils),
// so live checks in the form and the saved result always agree.
//
// A rule looks like { field, op, value }, for example:
//   { field: "mood", op: "in", value: ["Romantic", "Chill"] }
//   { field: "energy", op: "between", value: [40, 80] }
// ctx carries per-user data: likedIds (Set of track ids) and playedWithin ({ days: Set of track ids }).

export const YEAR_MIN = 1950;
export const YEAR_MAX = 2026;

export const RULE_FIELDS = {
  mood: { label: "Mood", type: "text", ops: ["in", "is", "isNot"] },
  language: { label: "Language", type: "text", ops: ["in", "is", "isNot"] },
  genre: { label: "Genre", type: "text", ops: ["in", "is", "isNot"] },
  artist: { label: "Artist", type: "artist", ops: ["in", "contains"] },
  title: { label: "Song title", type: "string", ops: ["contains"] },
  energy: { label: "Energy", type: "number", ops: ["between", "gt", "lt"], min: 0, max: 100, unit: "" },
  year: { label: "Release year", type: "number", ops: ["between", "gt", "lt"], min: YEAR_MIN, max: YEAR_MAX, unit: "" },
  duration: { label: "Length", type: "number", ops: ["lt", "gt", "between"], min: 1, max: 15, unit: "min" },
  liked: { label: "In my Liked Songs", type: "bool", ops: ["is"] },
  notPlayedDays: { label: "Not played for", type: "days", ops: ["atLeast"], min: 1, max: 365, unit: "days" },
};

export const OP_LABELS = {
  in: "is any of",
  is: "is",
  isNot: "is not",
  contains: "contains",
  gt: "is above",
  lt: "is below",
  between: "is between",
  atLeast: "at least",
};

const lower = (v) => String(v ?? "").toLowerCase().trim();
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const DAY = 24 * 60 * 60 * 1000;

// A sensible starting value whenever the user picks a new field or operator
export function defaultValue(field, op, meta = {}) {
  const def = RULE_FIELDS[field];
  const lists = { mood: meta.moods, language: meta.languages, genre: meta.genres };
  if (def.type === "text") {
    const first = (lists[field] || [])[0]?.name ?? (lists[field] || [])[0] ?? "";
    return op === "in" ? (first ? [first] : []) : first;
  }
  if (def.type === "artist") return op === "in" ? [] : "";
  if (def.type === "string") return "";
  if (def.type === "bool") return true;
  if (def.type === "days") return 7;
  if (op === "between") return field === "year" ? [2010, YEAR_MAX] : field === "duration" ? [3, 5] : [40, 80];
  if (field === "year") return 2015;
  if (field === "duration") return 4;
  return 60;
}

// Returns a message when a rule is not usable, or null when it is fine
export function checkRule(rule) {
  if (!rule || typeof rule !== "object") return "Rule is missing";
  const def = RULE_FIELDS[rule.field];
  if (!def) return `Unknown field "${rule.field}"`;
  if (!def.ops.includes(rule.op)) return `"${OP_LABELS[rule.op] || rule.op}" cannot be used with ${def.label}`;
  const v = rule.value;
  if (rule.op === "in") {
    if (!Array.isArray(v) || v.length === 0) return `Pick at least one ${def.label.toLowerCase()}`;
    if (v.some((x) => typeof x !== "string" || !x.trim())) return `${def.label} has an empty choice`;
    return null;
  }
  if (def.type === "text" || def.type === "string" || def.type === "artist") {
    if (typeof v !== "string" || !v.trim()) return `${def.label} needs a value`;
    if (rule.op === "contains" && v.trim().length < 2) return `Type at least 2 letters for ${def.label.toLowerCase()}`;
    return null;
  }
  if (def.type === "bool") return typeof v === "boolean" ? null : `${def.label} must be yes or no`;
  const inRange = (n) => typeof n === "number" && !Number.isNaN(n) && n >= def.min && n <= def.max;
  if (rule.op === "between") {
    if (!Array.isArray(v) || v.length !== 2 || !inRange(v[0]) || !inRange(v[1])) {
      return `${def.label} must be between ${def.min} and ${def.max}`;
    }
    if (v[0] > v[1]) return `${def.label}: the first number must be smaller`;
    return null;
  }
  return inRange(v) ? null : `${def.label} must be between ${def.min} and ${def.max}`;
}

const listText = (arr) => (arr.length <= 1 ? arr.join("") : `${arr.slice(0, -1).join(", ")} or ${arr[arr.length - 1]}`);

// Short text for a rule, e.g. "Mood is Romantic or Chill"
export function describeRule({ field, op, value }) {
  const def = RULE_FIELDS[field] || { label: field };
  const unit = def.unit ? ` ${def.unit}` : "";
  if (field === "liked") return value ? "Only songs I liked" : "Songs I have not liked yet";
  if (field === "notPlayedDays") return `Not played in the last ${value} days`;
  if (op === "in") return `${def.label} is ${listText(value)}`;
  if (op === "contains") return `${def.label} contains "${value}"`;
  if (op === "between") return `${def.label} between ${value[0]} and ${value[1]}${unit}`;
  if (op === "gt") return `${def.label} above ${value}${unit}`;
  if (op === "lt") return `${def.label} below ${value}${unit}`;
  if (op === "isNot") return `${def.label} is not ${value}`;
  return `${def.label} is ${value}`;
}

const trackNumber = (track, field) => (field === "duration" ? (track.duration || 0) / 60 : Number(track[field]));

export function matchesRule(track, rule, ctx = {}) {
  const { field, op, value } = rule;
  const id = String(track._id);
  if (field === "liked") return Boolean(ctx.likedIds?.has(id)) === Boolean(value);
  if (field === "notPlayedDays") return !ctx.playedWithin?.[value]?.has(id);
  const def = RULE_FIELDS[field];
  if (!def) return false;
  if (def.type === "artist") {
    const names = (track.artists && track.artists.length ? track.artists : [track.artist]).map(lower);
    if (op === "contains") return lower(track.artist).includes(lower(value));
    return value.some((a) => names.includes(lower(a)) || lower(track.artist).includes(lower(a)));
  }
  if (def.type === "text" || def.type === "string") {
    const t = lower(track[field]);
    if (op === "is") return t === lower(value);
    if (op === "isNot") return t !== lower(value);
    if (op === "in") return value.map(lower).includes(t);
    if (op === "contains") return t.includes(lower(value));
    return false;
  }
  const n = trackNumber(track, field);
  if (op === "gt") return n > value;
  if (op === "lt") return n < value;
  if (op === "between") return n >= value[0] && n <= value[1];
  return false;
}

// Reason shown on the "Why?" chip, written from the song's point of view
function reasonFor(track, rule) {
  const { field, op, value } = rule;
  const def = RULE_FIELDS[field];
  if (field === "liked") return value ? "You liked this song" : "Not in your likes yet";
  if (field === "notPlayedDays") return `You have not played it in ${value}+ days`;
  if (field === "artist") {
    const hit = op === "contains" ? value : value.find((a) => lower(track.artist).includes(lower(a))) || value[0];
    return `Artist: ${hit}`;
  }
  if (field === "title") return `Title contains "${value}"`;
  if (def.type === "text") return `${def.label}: ${track[field]}`;
  if (field === "duration") return `Length ${Math.round(((track.duration || 0) / 60) * 10) / 10} min (${describeRule(rule).toLowerCase()})`;
  return `${def.label} ${track[field]} (${describeRule(rule).replace(def.label + " ", "")})`;
}

// Which rules a song matched and how well it fits (0 to 100)
export function scoreTrack(track, rules, ctx = {}) {
  const hits = rules.filter((r) => matchesRule(track, r, ctx));
  return {
    reasons: hits.map((r) => reasonFor(track, r)),
    score: rules.length ? Math.round((hits.length / rules.length) * 100) : 0,
    liked: Boolean(ctx.likedIds?.has(String(track._id))),
  };
}

export function matchTrack(track, rules, matchType = "all", ctx = {}) {
  return matchType === "any" ? rules.some((r) => matchesRule(track, r, ctx)) : rules.every((r) => matchesRule(track, r, ctx));
}

// ---- MongoDB query building (used by the server) ----
export function ruleToQuery(rule, ctx = {}) {
  const { field, op, value } = rule;
  if (field === "liked") {
    const ids = [...(ctx.likedIds || [])];
    return value ? { _id: { $in: ids } } : { _id: { $nin: ids } };
  }
  if (field === "notPlayedDays") return { _id: { $nin: [...(ctx.playedWithin?.[value] || [])] } };
  const def = RULE_FIELDS[field];
  if (def.type === "artist") {
    const names = op === "in" ? value : [value];
    return { $or: names.map((a) => ({ artist: { $regex: escapeRegex(a), $options: "i" } })) };
  }
  if (op === "contains") return { [field]: { $regex: escapeRegex(value), $options: "i" } };
  if (op === "is") return { [field]: value };
  if (op === "isNot") return { [field]: { $ne: value } };
  if (op === "in") return { [field]: { $in: value } };
  const k = field === "duration" ? 60 : 1; // duration rules use minutes, the database stores seconds
  if (op === "gt") return { [field]: { $gt: value * k } };
  if (op === "lt") return { [field]: { $lt: value * k } };
  if (op === "between") return { [field]: { $gte: value[0] * k, $lte: value[1] * k } };
  return {};
}

export function buildQuery(rules, matchType = "all", ctx = {}, excludeIds = []) {
  const parts = rules.map((r) => ruleToQuery(r, ctx));
  const query = matchType === "any" ? { $or: parts } : { $and: parts };
  if (excludeIds.length) query._id = { $nin: excludeIds };
  return query;
}

// ---- Quick Build ----
// The simple form (chips and sliders) is turned into normal rules with this function.
export const QUICK_DEFAULT = {
  moods: [],
  languages: [],
  genres: [],
  artists: [],
  energy: [0, 100],
  years: [YEAR_MIN, YEAR_MAX],
  likedOnly: false,
  skipRecentDays: 0,
};

export function quickToRules(q = QUICK_DEFAULT) {
  const rules = [];
  if (q.moods?.length) rules.push({ field: "mood", op: "in", value: q.moods });
  if (q.languages?.length) rules.push({ field: "language", op: "in", value: q.languages });
  if (q.genres?.length) rules.push({ field: "genre", op: "in", value: q.genres });
  if (q.artists?.length) rules.push({ field: "artist", op: "in", value: q.artists });
  if (q.energy && (q.energy[0] > 0 || q.energy[1] < 100)) rules.push({ field: "energy", op: "between", value: q.energy });
  if (q.years && (q.years[0] > YEAR_MIN || q.years[1] < YEAR_MAX)) rules.push({ field: "year", op: "between", value: q.years });
  if (q.likedOnly) rules.push({ field: "liked", op: "is", value: true });
  if (q.skipRecentDays > 0) rules.push({ field: "notPlayedDays", op: "atLeast", value: q.skipRecentDays });
  return rules;
}

// Ready made SmartMixes shown on the Home page and in the builder
export const TEMPLATES = [
  { id: "party", name: "Bollywood Party", description: "Loud, fast dance numbers for a house party.", tags: ["party", "dance"], coverStyle: "sunset", sortBy: "energy",
    quick: { ...QUICK_DEFAULT, moods: ["Party"], energy: [70, 100] } },
  { id: "romantic", name: "Romantic Evenings", description: "Soft love songs for a slow evening.", tags: ["love", "evening"], coverStyle: "rose", sortBy: "best",
    quick: { ...QUICK_DEFAULT, moods: ["Romantic"], energy: [0, 65] } },
  { id: "gym", name: "Gym Motivation", description: "High energy songs to push one more set.", tags: ["workout"], coverStyle: "green", sortBy: "energy",
    quick: { ...QUICK_DEFAULT, moods: ["Motivational", "Party"], energy: [75, 100] } },
  { id: "retro", name: "Retro Classics", description: "Golden era Hindi film songs.", tags: ["retro", "classic"], coverStyle: "gold", sortBy: "newest",
    quick: { ...QUICK_DEFAULT, years: [YEAR_MIN, 1995] } },
  { id: "sad", name: "Heartbreak Hours", description: "Sad songs for rainy nights.", tags: ["sad", "night"], coverStyle: "ocean", sortBy: "best",
    quick: { ...QUICK_DEFAULT, moods: ["Sad"] } },
  { id: "punjabi", name: "Punjabi Hits", description: "Punjabi pop from the last few years.", tags: ["punjabi"], coverStyle: "purple", sortBy: "popular",
    quick: { ...QUICK_DEFAULT, languages: ["Punjabi"] } },
  { id: "chill", name: "Indie Chill", description: "Calm indie and acoustic songs for study.", tags: ["study", "chill"], coverStyle: "ocean", sortBy: "best",
    quick: { ...QUICK_DEFAULT, moods: ["Chill"], energy: [0, 60] } },
  { id: "sufi", name: "Sufi and Devotional", description: "Qawwali, Sufi and prayer songs.", tags: ["sufi"], coverStyle: "gold", sortBy: "best",
    quick: { ...QUICK_DEFAULT, moods: ["Devotional"] } },
  { id: "rediscover", name: "Rediscover", description: "Songs you have not played this week.", tags: ["rediscover"], coverStyle: "mosaic", sortBy: "shuffle",
    quick: { ...QUICK_DEFAULT, skipRecentDays: 7 } },
];

export const DAY_MS = DAY;
