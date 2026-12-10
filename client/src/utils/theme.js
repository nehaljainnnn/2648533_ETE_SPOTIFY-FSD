// Colours for moods, languages and SmartMix covers (full class names so Tailwind can see them)
export const MOOD_STYLE = {
  Romantic: "from-rose-500 to-pink-900",
  Party: "from-orange-500 to-fuchsia-800",
  Sad: "from-sky-700 to-indigo-950",
  Chill: "from-teal-500 to-cyan-950",
  Motivational: "from-lime-500 to-emerald-900",
  Devotional: "from-amber-400 to-orange-900",
  Happy: "from-yellow-400 to-orange-700",
};

export const LANGUAGE_STYLE = {
  Hindi: "from-orange-500 to-red-800",
  Punjabi: "from-violet-500 to-purple-900",
  English: "from-blue-500 to-indigo-900",
  Telugu: "from-emerald-500 to-teal-900",
  Urdu: "from-cyan-600 to-slate-900",
  Instrumental: "from-zinc-500 to-zinc-900",
};

export const GENRE_STYLE = {
  Bollywood: "from-pink-600 to-orange-700",
  "Retro Bollywood": "from-amber-600 to-stone-900",
  "Punjabi Pop": "from-purple-600 to-fuchsia-900",
  Indie: "from-teal-600 to-slate-900",
  Sufi: "from-yellow-600 to-amber-950",
  "International Pop": "from-sky-500 to-blue-950",
  Tollywood: "from-red-600 to-rose-950",
};

export const COVER_STYLES = {
  mosaic: { label: "Song covers", className: "from-zinc-700 to-zinc-900" },
  green: { label: "Green", className: "from-emerald-400 to-green-900" },
  purple: { label: "Purple", className: "from-violet-500 to-indigo-950" },
  sunset: { label: "Sunset", className: "from-orange-400 to-rose-800" },
  ocean: { label: "Ocean", className: "from-cyan-400 to-blue-950" },
  rose: { label: "Rose", className: "from-pink-400 to-rose-900" },
  gold: { label: "Gold", className: "from-amber-300 to-yellow-800" },
};

export const styleFor = (type, name) =>
  (type === "mood" ? MOOD_STYLE : type === "language" ? LANGUAGE_STYLE : GENRE_STYLE)[name] || "from-zinc-600 to-zinc-900";

export const SORT_OPTIONS = [
  { value: "best", label: "Best match first" },
  { value: "newest", label: "Newest first" },
  { value: "popular", label: "Most played" },
  { value: "energy", label: "Highest energy" },
  { value: "shuffle", label: "Shuffle" },
];
