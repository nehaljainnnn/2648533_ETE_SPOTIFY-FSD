import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/api.js";
import TrackRow from "../components/TrackRow.jsx";
import ArtistCard from "../components/ArtistCard.jsx";
import MoodTile from "../components/MoodTile.jsx";
import Loader from "../components/Loader.jsx";
import { SearchIcon, CloseIcon } from "../components/Icons.jsx";

const selectClass = "rounded-full border border-white/15 bg-elevated px-4 py-2 text-sm transition hover:border-white/40 focus:border-brand focus:outline-hidden";

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState(params.get("q") || "");
  const [query, setQuery] = useState(text);
  const [language, setLanguage] = useState(params.get("language") || "");
  const [mood, setMood] = useState(params.get("mood") || "");
  const [sort, setSort] = useState(params.get("sort") || "trending");
  const [meta, setMeta] = useState({ genres: [], moods: [], languages: [], artists: [] });
  const [result, setResult] = useState({ tracks: [], total: 0, page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getMeta().then(setMeta).catch(() => {});
  }, []);

  // Debounce: search 350 ms after the user stops typing
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text]);

  // Back to page 1 when a filter changes, and keep the filters in the URL so the page can be shared
  useEffect(() => {
    setPage(1);
    const next = {};
    if (query) next.q = query;
    if (language) next.language = language;
    if (mood) next.mood = mood;
    if (sort !== "trending") next.sort = sort;
    setParams(next, { replace: true });
  }, [query, language, mood, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api
      .getTracks({ search: query, language: language || undefined, mood: mood || undefined, sort, page, limit: 10 })
      .then((data) => active && setResult((old) => (page === 1 ? data : { ...data, tracks: [...old.tracks, ...data.tracks] })))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [query, language, mood, sort, page]);

  const filtering = query || language || mood;
  const artistHits = query ? meta.artists.filter((a) => a.name.toLowerCase().includes(query.toLowerCase())).slice(0, 6) : [];
  const clearAll = () => { setText(""); setLanguage(""); setMood(""); setSort("trending"); };

  return (
    <div className="space-y-8 pt-2">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-2xl">
        <label htmlFor="search" className="sr-only">Search songs, artists or albums</label>
        <SearchIcon size={22} className="absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
        <input id="search" type="search" value={text} onChange={(e) => setText(e.target.value)} autoFocus
          placeholder="What do you want to listen to? Try Arijit, Kesariya or Punjabi"
          className="w-full rounded-full border-2 border-transparent bg-elevated py-4 pr-5 pl-14 text-lg text-white transition placeholder:text-muted hover:bg-[#333] focus:border-white focus:outline-hidden" />
      </form>

      <div className="flex flex-wrap items-center gap-3">
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className={selectClass} aria-label="Language">
          <option value="">All languages</option>
          {meta.languages.map((l) => <option key={l.name} value={l.name}>{l.name}</option>)}
        </select>
        <select value={mood} onChange={(e) => setMood(e.target.value)} className={selectClass} aria-label="Mood">
          <option value="">All moods</option>
          {meta.moods.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectClass} aria-label="Sort by">
          <option value="trending">Sort: Chart order</option>
          <option value="popular">Sort: Most played</option>
          <option value="newest">Sort: Newest first</option>
          <option value="oldest">Sort: Oldest first</option>
          <option value="energy">Sort: Highest energy</option>
          <option value="title">Sort: Title A to Z</option>
        </select>
        {(filtering || sort !== "trending") && (
          <button onClick={clearAll} className="flex items-center gap-1 rounded-full bg-white/10 px-4 py-2 text-sm transition hover:scale-105 hover:bg-white/20">
            <CloseIcon size={14} /> Clear
          </button>
        )}
        <span className="ml-auto text-sm text-muted" aria-live="polite">{result.total} songs</span>
      </div>

      {artistHits.length > 0 && (
        <section>
          <h2 className="mb-2 text-xl font-bold">Artists</h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {artistHits.map((a) => <ArtistCard key={a.name} artist={a} />)}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-xl font-bold">{filtering ? "Songs" : "All songs"}</h2>
        {error && <p className="rounded-md bg-red-500/10 p-3 text-red-300">{error}</p>}
        {!error && !loading && result.tracks.length === 0 && (
          <div className="rounded-lg bg-panel p-8 text-center">
            <p className="text-lg font-bold">No songs found{query && ` for "${query}"`}</p>
            <p className="text-muted">Check the spelling or try another language or mood.</p>
          </div>
        )}
        <ul className="space-y-1">
          {result.tracks.map((t, i) => <TrackRow key={t._id} track={t} index={i} list={result.tracks} source="Search" />)}
        </ul>
        {loading && <Loader rows={3} />}
        {!loading && page < result.pages && (
          <div className="mt-4 text-center">
            <button onClick={() => setPage((p) => p + 1)} className="rounded-full border border-white/30 px-6 py-2 font-bold transition hover:scale-105 hover:border-white">Load more</button>
          </div>
        )}
      </section>

      {!filtering && (
        <>
          <section>
            <h2 className="mb-3 text-xl font-bold">Browse by mood</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{meta.moods.map((m) => <MoodTile key={m.name} type="mood" item={m} size="lg" />)}</div>
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">Browse by genre</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{meta.genres.map((g) => <MoodTile key={g.name} type="genre" item={g} />)}</div>
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">Browse by language</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{meta.languages.map((l) => <MoodTile key={l.name} type="language" item={l} />)}</div>
          </section>
        </>
      )}
    </div>
  );
}
