import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePlayer } from "../context/PlayerContext.jsx";
import { useFeedback } from "../context/FeedbackContext.jsx";
import { artistLink, formatTime, mediaUrl } from "../utils/format.js";
import Equalizer from "./Equalizer.jsx";
import { PlayIcon, PauseIcon, NextIcon, PrevIcon, VolumeIcon, MuteIcon, HeartIcon, ShuffleIcon, RepeatIcon, NowPlayingIcon } from "./Icons.jsx";

export default function PlayerBar() {
  const p = usePlayer();
  const { current, isPlaying, progress, duration, volume } = p;
  const { feedback, giveFeedback } = useFeedback();
  const [lastVolume, setLastVolume] = useState(0.8);
  const navigate = useNavigate();

  // Space bar plays / pauses, unless the user is typing in a form field
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (e.code === "Space" && !["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(tag) && !e.target.isContentEditable) {
        e.preventDefault();
        p.togglePlay();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [p.togglePlay]); // eslint-disable-line react-hooks/exhaustive-deps

  const pct = duration ? (progress / duration) * 100 : 0;
  const liked = current && feedback[current._id] === "like";
  const toggleMute = () => {
    if (volume > 0) {
      setLastVolume(volume);
      p.setVolume(0);
    } else p.setVolume(lastVolume || 0.8);
  };
  const small = "text-muted transition hover:scale-110 hover:text-white disabled:opacity-40";

  return (
    <section className="grid grid-cols-[1fr_auto] items-center gap-3 border-t border-white/10 bg-black px-3 py-2 md:grid-cols-[1fr_2fr_1fr] md:px-4 md:py-3" aria-label="Music player">
      <div className="flex min-w-0 items-center gap-3">
        {current ? (
          <>
            <button onClick={() => navigate("/now-playing")} className="group relative shrink-0" aria-label="Open Now Playing">
              <img src={mediaUrl(current.cover)} alt="" className="h-12 w-12 rounded object-cover shadow-lg transition group-hover:scale-105 md:h-14 md:w-14" />
            </button>
            <div className="min-w-0">
              <Link to="/now-playing" className="flex items-center gap-2 truncate text-sm font-semibold hover:underline">
                {isPlaying && <Equalizer bars={3} className="h-3" />}
                <span className="truncate">{current.title}</span>
              </Link>
              <Link to={artistLink(current.artists?.[0] || current.artist)} className="block truncate text-xs text-muted hover:text-white hover:underline">{current.artist}</Link>
            </div>
            <button
              onClick={() => giveFeedback(current._id, "like")}
              className={`hidden shrink-0 p-1 transition hover:scale-110 sm:block ${liked ? "text-brand" : "text-muted hover:text-white"}`}
              aria-label={liked ? "Remove from Liked Songs" : "Save to Liked Songs"}
              aria-pressed={liked}
            >
              <HeartIcon filled={liked} size={18} />
            </button>
          </>
        ) : (
          <p className="text-sm text-muted">Pick a song to start listening</p>
        )}
      </div>

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-5">
          <button onClick={() => p.setShuffle(!p.shuffle)} disabled={!current} className={`hidden md:block ${p.shuffle ? "text-brand" : small}`} aria-label="Shuffle" aria-pressed={p.shuffle}>
            <ShuffleIcon size={18} />
          </button>
          <button onClick={() => p.prev()} disabled={!current} className={`hidden md:block ${small}`} aria-label="Previous song"><PrevIcon /></button>
          <button
            onClick={() => p.togglePlay()}
            disabled={!current}
            className="grid h-10 w-10 place-items-center rounded-full bg-white text-black transition hover:scale-110 disabled:opacity-40"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
          </button>
          <button onClick={() => p.next()} disabled={!current} className={`hidden md:block ${small}`} aria-label="Next song"><NextIcon /></button>
          <button onClick={p.cycleRepeat} disabled={!current} className={`relative hidden md:block ${p.repeat !== "off" ? "text-brand" : small}`} aria-label={`Repeat: ${p.repeat}`}>
            <RepeatIcon size={18} />
            {p.repeat === "one" && <span className="absolute -top-2 -right-2 text-[10px] font-bold">1</span>}
          </button>
        </div>
        <div className="hidden w-full max-w-xl items-center gap-2 text-xs text-muted md:flex">
          <span className="w-10 text-right">{formatTime(progress)}</span>
          <input type="range" className="slider flex-1" min="0" max={duration || 0} step="0.1" value={progress}
            onChange={(e) => p.seek(Number(e.target.value))} style={{ "--fill": `${pct}%` }} aria-label="Seek" disabled={!current} />
          <span className="w-10">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="hidden items-center justify-end gap-3 md:flex">
        <Link to="/now-playing" className={small} aria-label="Now Playing view" title="Now Playing"><NowPlayingIcon size={18} /></Link>
        <button onClick={toggleMute} className={small} aria-label={volume === 0 ? "Unmute" : "Mute"}>
          {volume === 0 ? <MuteIcon size={18} /> : <VolumeIcon size={18} />}
        </button>
        <input type="range" className="slider w-28" min="0" max="1" step="0.01" value={volume}
          onChange={(e) => p.setVolume(Number(e.target.value))} style={{ "--fill": `${volume * 100}%` }} aria-label="Volume" />
      </div>
    </section>
  );
}
