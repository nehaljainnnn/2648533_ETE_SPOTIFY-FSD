import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/api.js";
import { usePlayer } from "../context/PlayerContext.jsx";
import { styleFor } from "../utils/theme.js";
import { formatLength } from "../utils/format.js";
import TrackRow from "../components/TrackRow.jsx";
import MoodTile from "../components/MoodTile.jsx";
import Loader from "../components/Loader.jsx";
import { PlayIcon, ShuffleIcon, SparkIcon } from "../components/Icons.jsx";

const TYPES = { mood: "Mood", genre: "Genre", language: "Language" };
const META_KEY = { mood: "moods", genre: "genres", language: "languages" };

// /browse/:type/:value, for example /browse/mood/Romantic
export default function Browse() {
  const { type, value } = useParams();
  const { playList } = usePlayer();
  const [tracks, setTracks] = useState(null);
  const [others, setOthers] = useState([]);
  const [sort, setSort] = useState("trending");

  useEffect(() => {
    setTracks(null);
    api.getTracks({ [type]: value, sort, limit: 60 }).then((d) => setTracks(d.tracks)).catch(() => setTracks([]));
  }, [type, value, sort]);

  useEffect(() => {
    api.getMeta().then((m) => setOthers((m[META_KEY[type]] || []).filter((x) => x.name !== value))).catch(() => {});
  }, [type, value]);

  if (!TYPES[type]) return <p className="pt-6">Unknown category.</p>;
  const quickKey = { mood: "moods", genre: "genres", language: "languages" }[type];

  return (
    <div className="space-y-6">
      <header className={`-mx-4 bg-linear-to-b px-4 pt-10 pb-6 md:-mx-8 md:px-8 ${styleFor(type, value)}`}>
        <p className="text-sm font-bold uppercase">{TYPES[type]}</p>
        <h1 className="text-5xl font-extrabold md:text-7xl">{value}</h1>
        {tracks && <p className="mt-2 text-white/80">{tracks.length} songs · {formatLength(tracks.reduce((s, t) => s + (t.duration || 0), 0))}</p>}
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => playList(tracks || [], `${TYPES[type]}: ${value}`)} disabled={!tracks?.length}
          className="grid h-14 w-14 place-items-center rounded-full bg-brand text-black shadow-lg transition hover:scale-110 hover:bg-brand-light disabled:opacity-40" aria-label={`Play ${value}`}>
          <PlayIcon size={24} />
        </button>
        <button onClick={() => playList(tracks || [], `${TYPES[type]}: ${value}`, true)} disabled={!tracks?.length}
          className="flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-bold transition hover:scale-105 hover:border-white">
          <ShuffleIcon size={16} /> Shuffle
        </button>
        <Link to={`/smartmix/new?${quickKey}=${encodeURIComponent(value)}`} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition hover:scale-105">
          <SparkIcon size={16} /> Make a SmartMix from this
        </Link>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="ml-auto rounded-full border border-white/15 bg-elevated px-4 py-2 text-sm" aria-label="Sort">
          <option value="trending">Chart order</option>
          <option value="popular">Most played</option>
          <option value="newest">Newest first</option>
          <option value="energy">Highest energy</option>
        </select>
      </div>

      {!tracks ? <Loader rows={8} /> : (
        <ul className="space-y-1">
          {tracks.map((t, i) => <TrackRow key={t._id} track={t} index={i} list={tracks} source={`${TYPES[type]}: ${value}`} />)}
        </ul>
      )}

      {others.length > 0 && (
        <section className="pt-6">
          <h2 className="mb-3 text-2xl font-bold">Other {TYPES[type].toLowerCase()}s</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{others.map((o) => <MoodTile key={o.name} type={type} item={o} />)}</div>
        </section>
      )}
    </div>
  );
}
