import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api.js";
import PlaylistCard from "../components/PlaylistCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";
import { HeartIcon, SearchIcon, PlusIcon } from "../components/Icons.jsx";

export default function Library() {
  const [playlists, setPlaylists] = useState([]);
  const [liked, setLiked] = useState([]);
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("recent");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getPlaylists(), api.getFeedback({ type: "like" })])
      .then(([p, l]) => { setPlaylists(p); setLiked(l); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const allTags = useMemo(() => [...new Set(playlists.flatMap((p) => p.tags))].sort(), [playlists]);

  // The list is small, so filtering and sorting happen in the browser
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = playlists.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!tag || p.tags.includes(tag)));
    const sorters = {
      recent: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
      name: (a, b) => a.name.localeCompare(b.name),
      size: (a, b) => b.trackCount - a.trackCount,
    };
    return [...list].sort(sorters[sort]);
  }, [playlists, search, tag, sort]);

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Your Library</h1>
        <Link to="/smartmix/new" className="flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-bold text-black transition hover:scale-105 hover:bg-brand-light"><PlusIcon size={18} /> New SmartMix</Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <SearchIcon size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search in Your Library" aria-label="Search your library"
            className="rounded-full border border-white/15 bg-elevated py-2 pr-4 pl-9 text-sm focus:border-brand focus:outline-hidden" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
          <button onClick={() => setTag("")} aria-pressed={!tag} className={`rounded-full px-3 py-1.5 text-sm transition hover:scale-105 ${!tag ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"}`}>All</button>
          {allTags.map((t) => (
            <button key={t} onClick={() => setTag(tag === t ? "" : t)} aria-pressed={tag === t} className={`rounded-full px-3 py-1.5 text-sm transition hover:scale-105 ${tag === t ? "bg-brand text-black" : "bg-white/10 hover:bg-white/20"}`}>#{t}</button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="ml-auto rounded-full border border-white/15 bg-elevated px-4 py-2 text-sm" aria-label="Sort">
          <option value="recent">Recently updated</option>
          <option value="name">Name</option>
          <option value="size">Most songs</option>
        </select>
      </div>

      {error && <p className="rounded-md bg-red-500/10 p-3 text-red-300">{error}</p>}

      {loading ? <Loader cards rows={5} /> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <Link to="/liked" className="lift group col-span-2 flex flex-col justify-end overflow-hidden rounded-lg bg-linear-to-br from-indigo-700 to-emerald-400 p-5">
            <p className="mb-4 line-clamp-2 text-sm text-white/90">{liked.slice(0, 6).map((f) => f.track.title).join(" · ") || "Songs you like will show up here."}</p>
            <HeartIcon filled size={32} />
            <h2 className="mt-2 text-3xl font-extrabold">Liked Songs</h2>
            <p>{liked.length} liked songs</p>
          </Link>
          {shown.map((p) => <PlaylistCard key={p._id} playlist={p} />)}
        </div>
      )}

      {!loading && !error && shown.length === 0 && (
        playlists.length ? <p className="text-muted">No SmartMix matches this search or tag.</p>
          : <EmptyState title="No SmartMixes yet" text="Build one from moods, languages and artists in under a minute." actionLabel="Create SmartMix" actionTo="/smartmix/new" />
      )}
    </div>
  );
}
