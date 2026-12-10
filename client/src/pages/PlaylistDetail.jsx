import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/api.js";
import { usePlayer } from "../context/PlayerContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { describeRule } from "../utils/ruleEngine.js";
import { SORT_OPTIONS } from "../utils/theme.js";
import { formatLength, timeAgo } from "../utils/format.js";
import CoverArt from "../components/CoverArt.jsx";
import TrackRow from "../components/TrackRow.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Loader from "../components/Loader.jsx";
import { PlayIcon, PauseIcon, RefreshIcon, EditIcon, TrashIcon, ShuffleIcon, CopyIcon, SearchIcon, ClockIcon } from "../components/Icons.jsx";

export default function PlaylistDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { user } = useAuth();
  const { current, isPlaying, playList, togglePlay } = usePlayer();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const [order, setOrder] = useState("saved");
  const [removed, setRemoved] = useState(0);

  useEffect(() => {
    setData(null);
    setError("");
    api.getPlaylist(id).then(setData).catch((err) => setError(err.message));
  }, [id]);

  // Search and re-order inside the SmartMix without changing what is saved
  const items = useMemo(() => {
    if (!data) return [];
    const q = filter.trim().toLowerCase();
    const list = data.items.filter(({ track }) => !q || `${track.title} ${track.artist} ${track.album}`.toLowerCase().includes(q));
    const sorters = {
      title: (a, b) => a.track.title.localeCompare(b.track.title),
      newest: (a, b) => (b.track.year || 0) - (a.track.year || 0),
      energy: (a, b) => b.track.energy - a.track.energy,
      match: (a, b) => b.score - a.score,
    };
    return order === "saved" ? list : [...list].sort(sorters[order]);
  }, [data, filter, order]);

  const tracks = items.map((i) => i.track);
  const playingThis = current && data?.items.some((i) => i.track._id === current._id);
  const source = data ? `SmartMix: ${data.playlist.name}` : "";

  const run = async (kind, fn) => {
    setBusy(kind);
    try {
      await fn();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusy("");
    }
  };

  const refresh = () => run("refresh", async () => {
    const res = await api.refreshPlaylist(id);
    setData(res);
    setRemoved(0);
    showToast(`Refreshed: ${res.items.length} songs match your rules now`);
  });
  const duplicate = () => run("copy", async () => {
    const copy = await api.duplicatePlaylist(id);
    showToast(`Created "${copy.name}"`);
    navigate(`/playlist/${copy._id}`);
  });
  const remove = () => run("delete", async () => {
    const res = await api.deletePlaylist(id);
    showToast(res.message);
    navigate("/library");
  });

  // Disliked or hidden songs leave the list straight away
  const onFeedback = (track, type, result) => {
    if (result === "dislike" || result === "hide") {
      setData((d) => ({ ...d, items: d.items.filter((i) => i.track._id !== track._id) }));
      setRemoved((n) => n + 1);
    }
  };
  const closeModal = useCallback(() => setConfirmOpen(false), []);

  if (error)
    return (
      <div className="mt-10 text-center">
        <h1 className="mb-2 text-2xl font-bold">{error}</h1>
        <Link to="/library" className="text-brand hover:underline">Back to Your Library</Link>
      </div>
    );
  if (!data) return <Loader rows={8} />;

  const { playlist } = data;
  const total = data.items.reduce((s, i) => s + (i.track.duration || 0), 0);
  const btn = "flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-bold transition hover:scale-105 hover:border-white disabled:opacity-50";

  return (
    <div className="space-y-6">
      <header className="-mx-4 flex flex-col gap-6 bg-linear-to-b from-emerald-700/70 via-emerald-950/40 to-transparent px-4 pt-10 pb-6 sm:flex-row sm:items-end md:-mx-8 md:px-8">
        <CoverArt covers={data.items.slice(0, 4).map((i) => i.track.cover)} coverStyle={playlist.coverStyle} name={playlist.name}
          className="h-52 w-52 shrink-0 shadow-2xl" textSize="text-2xl" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">SmartMix</p>
          <h1 className="text-4xl font-extrabold break-words md:text-6xl">{playlist.name}</h1>
          {playlist.description && <p className="mt-2 text-white/80">{playlist.description}</p>}
          <p className="mt-3 text-sm">
            <span className="font-bold">{user?.name}</span>
            <span className="text-white/70"> · {data.items.length} songs · {formatLength(total)} · refreshed {timeAgo(playlist.lastRefreshed)}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-black/40 px-3 py-1 text-xs">Match {playlist.matchType === "all" ? "all rules" : "any rule"}</span>
            {playlist.rules.map((r, i) => <span key={i} className="rounded-full bg-brand/20 px-3 py-1 text-xs text-brand">{describeRule(r)}</span>)}
            <span className="flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 text-xs"><ClockIcon size={12} /> Auto refresh {playlist.autoRefresh ? "on" : "off"}</span>
            {playlist.tags.map((t) => <span key={t} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">#{t}</span>)}
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => (playingThis ? togglePlay() : playList(tracks, source))} disabled={!tracks.length}
          className="grid h-14 w-14 place-items-center rounded-full bg-brand text-black shadow-lg transition hover:scale-110 hover:bg-brand-light disabled:opacity-40"
          aria-label={playingThis && isPlaying ? "Pause" : "Play SmartMix"}>
          {playingThis && isPlaying ? <PauseIcon size={24} /> : <PlayIcon size={24} />}
        </button>
        <button onClick={() => playList(tracks, source, true)} disabled={!tracks.length} className={btn}><ShuffleIcon size={16} /> Shuffle</button>
        <button onClick={refresh} disabled={busy === "refresh"} className={btn}><RefreshIcon size={16} className={busy === "refresh" ? "animate-spin" : ""} /> {busy === "refresh" ? "Refreshing..." : "Refresh"}</button>
        <Link to={`/smartmix/${playlist._id}/edit`} className={btn}><EditIcon size={16} /> Edit rules</Link>
        <button onClick={duplicate} disabled={busy === "copy"} className={btn}><CopyIcon size={16} /> Duplicate</button>
        <button onClick={() => setConfirmOpen(true)} className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-red-400 transition hover:scale-105 hover:bg-red-500/10"><TrashIcon size={16} /> Delete</button>
      </div>

      {removed > 0 && (
        <div className="fade-up flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white/5 p-3 text-sm">
          <span>{removed} {removed === 1 ? "song was" : "songs were"} removed by your feedback. Refresh to fill the gap with new matches.</span>
          <button onClick={refresh} className="rounded-full bg-white px-4 py-1.5 font-bold text-black transition hover:scale-105">Refresh now</button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <SearchIcon size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find in this SmartMix" aria-label="Find in this SmartMix"
            className="rounded-full border border-white/15 bg-elevated py-2 pr-4 pl-9 text-sm focus:border-brand focus:outline-hidden" />
        </div>
        <select value={order} onChange={(e) => setOrder(e.target.value)} className="rounded-full border border-white/15 bg-elevated px-4 py-2 text-sm" aria-label="Order">
          <option value="saved">Order: {SORT_OPTIONS.find((o) => o.value === playlist.sortBy)?.label || "Saved order"}</option>
          <option value="match">Order: Best match</option>
          <option value="title">Order: Title</option>
          <option value="newest">Order: Newest</option>
          <option value="energy">Order: Energy</option>
        </select>
        <p className="ml-auto text-xs text-muted">Use the heart, thumbs down and eye buttons on each song to like, dislike or hide it.</p>
      </div>

      {data.items.length === 0 ? (
        <div className="rounded-lg bg-panel p-8 text-center">
          <p className="text-lg font-bold">No songs match these rules right now</p>
          <p className="text-muted">Edit the rules or press Refresh.</p>
        </div>
      ) : (
        <div>
          <div className="hidden grid-cols-[2.5rem_minmax(0,3fr)_minmax(0,2fr)_auto_3.5rem] gap-3 border-b border-white/10 px-2 pb-2 text-xs font-bold tracking-wider text-muted uppercase md:grid">
            <span className="text-center">#</span><span>Title</span><span>Album · details</span><span>Match · why · like / dislike / hide</span><span className="text-right">Time</span>
          </div>
          <ul className="mt-2 space-y-1">
            {items.map(({ track, reasons, score }, i) => (
              <TrackRow key={track._id} track={track} index={i} list={tracks} reasons={reasons} score={score} onFeedback={onFeedback} source={source} />
            ))}
          </ul>
        </div>
      )}

      <ConfirmModal open={confirmOpen} title="Delete this SmartMix?" message={`"${playlist.name}" will be removed from Your Library. Your likes and history stay.`}
        onConfirm={remove} onCancel={closeModal} busy={busy === "delete"} />
    </div>
  );
}
