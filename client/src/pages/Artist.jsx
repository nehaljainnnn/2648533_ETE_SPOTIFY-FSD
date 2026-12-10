import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/api.js";
import { usePlayer } from "../context/PlayerContext.jsx";
import { mediaUrl } from "../utils/format.js";
import TrackRow from "../components/TrackRow.jsx";
import ArtistCard from "../components/ArtistCard.jsx";
import Shelf from "../components/Shelf.jsx";
import Loader from "../components/Loader.jsx";
import { PlayIcon, ShuffleIcon, SparkIcon } from "../components/Icons.jsx";

// /artist/:name
export default function Artist() {
  const { name } = useParams();
  const { playList } = usePlayer();
  const [tracks, setTracks] = useState(null);
  const [catalog, setCatalog] = useState([]);

  useEffect(() => {
    setTracks(null);
    api.getTracks({ artist: name, limit: 60 }).then((d) => setTracks(d.tracks)).catch(() => setTracks([]));
  }, [name]);

  useEffect(() => {
    api.getTracks({ limit: 60 }).then((d) => setCatalog(d.tracks)).catch(() => {});
  }, []);

  // Group the songs by album for the "Albums" grid
  const albums = useMemo(() => {
    const map = new Map();
    (tracks || []).forEach((t) => {
      const key = t.album || t.title;
      if (!map.has(key)) map.set(key, { name: key, cover: t.cover, year: t.year, tracks: [] });
      map.get(key).tracks.push(t);
    });
    return [...map.values()];
  }, [tracks]);

  // "Fans also like": other artists with songs in the same moods
  const similar = useMemo(() => {
    if (!tracks?.length) return [];
    const moods = new Set(tracks.map((t) => t.mood));
    const map = new Map();
    for (const t of catalog) {
      const a = t.artists?.[0] || t.artist;
      if (a === name || !moods.has(t.mood) || t.artist.includes(name)) continue;
      if (!map.has(a)) map.set(a, { name: a, count: 0, cover: t.cover });
      map.get(a).count++;
    }
    return [...map.values()].sort((x, y) => y.count - x.count).slice(0, 12);
  }, [catalog, tracks, name]);

  if (!tracks) return <Loader rows={8} />;
  const cover = tracks[0]?.cover;
  const plays = tracks.reduce((s, t) => s + (t.playCount || 0), 0);

  return (
    <div className="space-y-8">
      <header className="relative -mx-4 overflow-hidden px-4 pt-12 pb-8 md:-mx-8 md:px-8">
        {cover && <img src={mediaUrl(cover)} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover blur-3xl brightness-50" />}
        <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-end">
          {cover && <img src={mediaUrl(cover)} alt="" className="h-48 w-48 rounded-full object-cover shadow-2xl ring-4 ring-black/30" />}
          <div>
            <p className="text-sm font-bold">Artist</p>
            <h1 className="text-5xl font-extrabold break-words md:text-7xl">{name}</h1>
            <p className="mt-2 text-white/80">{tracks.length} songs on SmartMix · {plays} plays</p>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => playList(tracks, name)} disabled={!tracks.length} className="grid h-14 w-14 place-items-center rounded-full bg-brand text-black shadow-lg transition hover:scale-110 hover:bg-brand-light disabled:opacity-40" aria-label={`Play ${name}`}>
          <PlayIcon size={24} />
        </button>
        <button onClick={() => playList(tracks, name, true)} disabled={!tracks.length} className="flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-bold transition hover:scale-105 hover:border-white">
          <ShuffleIcon size={16} /> Shuffle
        </button>
        <Link to={`/smartmix/new?artists=${encodeURIComponent(name)}`} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition hover:scale-105">
          <SparkIcon size={16} /> SmartMix with {name}
        </Link>
      </div>

      {tracks.length === 0 ? (
        <p className="text-muted">No songs by this artist yet.</p>
      ) : (
        <section>
          <h2 className="mb-3 text-2xl font-bold">Popular</h2>
          <ul className="space-y-1">{tracks.map((t, i) => <TrackRow key={t._id} track={t} index={i} list={tracks} source={name} />)}</ul>
        </section>
      )}

      {albums.length > 1 && (
        <section>
          <h2 className="mb-3 text-2xl font-bold">Albums and singles</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {albums.map((a) => (
              <button key={a.name} onClick={() => playList(a.tracks, a.name)} className="lift group rounded-lg bg-panel p-3 text-left hover:bg-card">
                <div className="mb-3 overflow-hidden rounded-md"><img src={mediaUrl(a.cover)} alt="" className="aspect-square w-full object-cover transition duration-300 group-hover:scale-110" /></div>
                <p className="truncate font-bold">{a.name}</p>
                <p className="text-sm text-muted">{a.year} · {a.tracks.length} {a.tracks.length === 1 ? "song" : "songs"}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <Shelf title="Fans also like">{similar.map((a) => <ArtistCard key={a.name} artist={a} />)}</Shelf>
      )}
    </div>
  );
}
