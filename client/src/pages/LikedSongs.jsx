import { useEffect, useState } from "react";
import { api } from "../api/api.js";
import { useFeedback } from "../context/FeedbackContext.jsx";
import { usePlayer } from "../context/PlayerContext.jsx";
import { formatLength } from "../utils/format.js";
import TrackRow from "../components/TrackRow.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";
import { HeartIcon, PlayIcon, ShuffleIcon } from "../components/Icons.jsx";

export default function LikedSongs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { feedback } = useFeedback();
  const { playList } = usePlayer();

  useEffect(() => {
    api.getFeedback({ type: "like" }).then((list) => setItems(list.map((f) => f.track).filter(Boolean))).finally(() => setLoading(false));
  }, []);

  // A song un-liked on this page disappears straight away
  const tracks = items.filter((t) => feedback[t._id] === "like");

  return (
    <div className="space-y-6">
      <header className="-mx-4 flex flex-col gap-6 bg-linear-to-b from-indigo-800 to-transparent px-4 pt-10 pb-6 sm:flex-row sm:items-end md:-mx-8 md:px-8">
        <div className="grid h-52 w-52 shrink-0 place-items-center rounded-lg bg-linear-to-br from-indigo-700 to-emerald-300 shadow-2xl"><HeartIcon filled size={72} /></div>
        <div>
          <p className="text-sm font-semibold">Playlist</p>
          <h1 className="text-5xl font-extrabold md:text-7xl">Liked Songs</h1>
          <p className="mt-2 text-sm text-white/80">{tracks.length} songs · {formatLength(tracks.reduce((s, t) => s + (t.duration || 0), 0))}</p>
        </div>
      </header>

      {tracks.length > 0 && (
        <div className="flex items-center gap-3">
          <button onClick={() => playList(tracks, "Liked Songs")} className="grid h-14 w-14 place-items-center rounded-full bg-brand text-black shadow-lg transition hover:scale-110" aria-label="Play Liked Songs"><PlayIcon size={24} /></button>
          <button onClick={() => playList(tracks, "Liked Songs", true)} className="flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-bold transition hover:scale-105 hover:border-white"><ShuffleIcon size={16} /> Shuffle</button>
        </div>
      )}

      {loading ? <Loader rows={5} /> : tracks.length ? (
        <ul className="space-y-1">{tracks.map((t, i) => <TrackRow key={t._id} track={t} index={i} list={tracks} source="Liked Songs" />)}</ul>
      ) : (
        <EmptyState title="Songs you like will appear here" text="Tap the heart on any song to save it." actionLabel="Find songs" actionTo="/search" />
      )}
    </div>
  );
}
