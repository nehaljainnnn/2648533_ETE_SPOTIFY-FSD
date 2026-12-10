import { Link } from "react-router-dom";
import { usePlayer } from "../context/PlayerContext.jsx";
import { artistLink, browseLink, formatTime, mediaUrl } from "../utils/format.js";
import FeedbackButtons from "../components/FeedbackButtons.jsx";
import Equalizer from "../components/Equalizer.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { PlayIcon, PauseIcon, NextIcon, PrevIcon, ShuffleIcon, RepeatIcon, ExternalIcon } from "../components/Icons.jsx";

// Full screen view of the current song with big artwork, controls, feedback and the queue
export default function NowPlaying() {
  const p = usePlayer();
  const { current, isPlaying, progress, duration, queue, index } = p;

  if (!current) {
    return (
      <div className="pt-8">
        <EmptyState title="Nothing is playing" text="Pick any song and it will show up here with big artwork, controls and the queue." actionLabel="Find something to play" actionTo="/search" />
      </div>
    );
  }

  const pct = duration ? (progress / duration) * 100 : 0;
  const upNext = queue.map((t, i) => ({ t, i })).filter(({ i }) => i !== index).slice(Math.max(0, index), Math.max(0, index) + 8);
  const ctl = "text-white/70 transition hover:scale-110 hover:text-white disabled:opacity-40";

  return (
    <div className="relative -mx-4 -mt-16 min-h-[calc(100vh-10rem)] overflow-hidden px-4 pt-20 pb-10 md:-mx-8 md:px-8">
      <img src={mediaUrl(current.cover)} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover blur-3xl brightness-[0.35]" />
      <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Artwork with a turning record behind it */}
        <div className="relative mx-auto w-full max-w-md">
          <div className={`spin-slow absolute inset-[6%] translate-x-[18%] rounded-full bg-[repeating-radial-gradient(circle,#111_0_2px,#1c1c1c_3px_5px)] shadow-2xl ${isPlaying ? "" : "spin-paused"}`}>
            <img src={mediaUrl(current.cover)} alt="" className="absolute inset-[35%] h-[30%] w-[30%] rounded-full object-cover" />
          </div>
          <img src={mediaUrl(current.cover)} alt={`Cover of ${current.title}`} className={`relative aspect-square w-[88%] rounded-xl object-cover shadow-2xl transition duration-500 ${isPlaying ? "glow scale-100" : "scale-95"}`} />
        </div>

        <div>
          <p className="mb-2 flex items-center gap-3 text-sm font-bold tracking-widest text-brand uppercase">
            <Equalizer playing={isPlaying} bars={5} className="h-5" /> {isPlaying ? "Now playing" : "Paused"} {p.source && <span className="text-white/60 normal-case">· from {p.source}</span>}
          </p>
          <h1 className="text-4xl leading-tight font-extrabold md:text-6xl">{current.title}</h1>
          <p className="mt-2 text-xl">
            {(current.artists?.length ? current.artists : [current.artist]).map((a, i) => (
              <span key={a}>{i > 0 && ", "}<Link to={artistLink(a)} className="hover:underline">{a}</Link></span>
            ))}
          </p>
          <p className="mt-1 text-white/70">{current.album} {current.year && `· ${current.year}`}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to={browseLink("mood", current.mood)} className="rounded-full bg-white/10 px-3 py-1 text-sm transition hover:scale-105 hover:bg-white/20">{current.mood}</Link>
            <Link to={browseLink("language", current.language)} className="rounded-full bg-white/10 px-3 py-1 text-sm transition hover:scale-105 hover:bg-white/20">{current.language}</Link>
            <Link to={browseLink("genre", current.genre)} className="rounded-full bg-white/10 px-3 py-1 text-sm transition hover:scale-105 hover:bg-white/20">{current.genre}</Link>
            <span className="rounded-full bg-white/10 px-3 py-1 text-sm">Energy {current.energy}</span>
          </div>

          <div className="mt-8">
            <input type="range" className="slider w-full" min="0" max={duration || 0} step="0.1" value={progress}
              onChange={(e) => p.seek(Number(e.target.value))} style={{ "--fill": `${pct}%` }} aria-label="Seek" />
            <div className="mt-1 flex justify-between text-xs text-white/70"><span>{formatTime(progress)}</span><span>{formatTime(duration)} preview</span></div>
          </div>

          <div className="mt-4 flex items-center gap-6">
            <button onClick={() => p.setShuffle(!p.shuffle)} className={p.shuffle ? "text-brand" : ctl} aria-label="Shuffle" aria-pressed={p.shuffle}><ShuffleIcon size={22} /></button>
            <button onClick={() => p.prev()} className={ctl} aria-label="Previous"><PrevIcon size={28} /></button>
            <button onClick={() => p.togglePlay()} className="grid h-16 w-16 place-items-center rounded-full bg-brand text-black shadow-xl transition hover:scale-110 hover:bg-brand-light" aria-label={isPlaying ? "Pause" : "Play"}>
              {isPlaying ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
            </button>
            <button onClick={() => p.next()} className={ctl} aria-label="Next"><NextIcon size={28} /></button>
            <button onClick={p.cycleRepeat} className={`relative ${p.repeat !== "off" ? "text-brand" : ctl}`} aria-label={`Repeat ${p.repeat}`}>
              <RepeatIcon size={22} />{p.repeat === "one" && <span className="absolute -top-2 -right-2 text-xs font-bold">1</span>}
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <FeedbackButtons trackId={current._id} size="lg" />
            {current.appleUrl && (
              <a href={current.appleUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-bold transition hover:scale-105 hover:border-white">
                <ExternalIcon size={16} /> Full song on Apple Music
              </a>
            )}
          </div>
        </div>
      </div>

      {upNext.length > 0 && (
        <section className="relative mt-12">
          <h2 className="mb-3 text-xl font-bold">Up next</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {upNext.map(({ t, i }) => (
              <li key={t._id + i}>
                <button onClick={() => p.jumpTo(i)} className="lift flex w-full items-center gap-3 rounded-lg bg-black/40 p-2 text-left backdrop-blur hover:bg-black/60">
                  <img src={mediaUrl(t.cover)} alt="" className="h-12 w-12 rounded object-cover" />
                  <span className="min-w-0"><span className="block truncate font-semibold">{t.title}</span><span className="block truncate text-sm text-white/60">{t.artist}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
