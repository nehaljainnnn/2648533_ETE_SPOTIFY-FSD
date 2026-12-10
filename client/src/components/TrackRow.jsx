import { Link } from "react-router-dom";
import { usePlayer } from "../context/PlayerContext.jsx";
import { artistLink, formatTime, mediaUrl } from "../utils/format.js";
import WhyThisTrack from "./WhyThisTrack.jsx";
import FeedbackButtons from "./FeedbackButtons.jsx";
import Equalizer from "./Equalizer.jsx";
import { PlayIcon, PauseIcon } from "./Icons.jsx";

// One song in a table. Click the row to play. Shows match %, Why chip and like / dislike / hide.
export default function TrackRow({ track, index, list, reasons, score, onFeedback, source = "", compact = false }) {
  const { current, isPlaying, playTrack, togglePlay } = usePlayer();
  const isCurrent = current?._id === track._id;
  const play = () => (isCurrent ? togglePlay() : playTrack(track, list, source));
  const mainArtist = track.artists?.[0] || track.artist;

  return (
    <li
      className={`group grid cursor-pointer items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-white/10 ${
        compact ? "grid-cols-[1.75rem_minmax(0,1fr)_auto]" : "grid-cols-[2rem_minmax(0,1fr)_auto] md:grid-cols-[2.5rem_minmax(0,3fr)_minmax(0,2fr)_auto_3.5rem]"
      } ${isCurrent ? "bg-white/5" : ""}`}
      onClick={play}
      onKeyDown={(e) => e.key === "Enter" && play()}
      tabIndex={0}
      aria-label={`Play ${track.title} by ${track.artist}`}
    >
      <span className="grid place-items-center text-sm text-muted">
        {isCurrent && isPlaying ? (
          <span className="group-hover:hidden"><Equalizer bars={3} /></span>
        ) : (
          <span className="group-hover:hidden">{index + 1}</span>
        )}
        <span className="hidden text-white group-hover:inline">{isCurrent && isPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}</span>
      </span>

      <div className="flex min-w-0 items-center gap-3">
        <img src={mediaUrl(track.cover)} alt="" className="h-11 w-11 shrink-0 rounded object-cover shadow transition group-hover:scale-105" loading="lazy" />
        <div className="min-w-0">
          <p className={`truncate font-semibold ${isCurrent ? "text-brand" : ""}`}>{track.title}</p>
          <p className="truncate text-sm text-muted">
            <Link to={artistLink(mainArtist)} onClick={(e) => e.stopPropagation()} className="hover:text-white hover:underline">
              {track.artist}
            </Link>
          </p>
        </div>
      </div>

      {!compact && (
        <div className="hidden min-w-0 md:block">
          <p className="truncate text-sm text-muted">{track.album || track.genre}</p>
          <p className="truncate text-xs text-muted/70">{track.mood} · {track.language} · {track.year}</p>
        </div>
      )}

      <div className="flex items-center gap-2">
        {score !== undefined && !compact && (
          <span className="hidden w-12 text-right text-xs font-bold text-brand lg:block" title="How many rules this song matched">{score}%</span>
        )}
        <WhyThisTrack reasons={reasons} score={score} />
        <FeedbackButtons trackId={track._id} only={compact ? ["like", "dislike"] : undefined} onChange={(type, result) => onFeedback?.(track, type, result)} />
      </div>

      {!compact && <span className="hidden text-right text-sm text-muted md:block">{formatTime(track.duration)}</span>}
    </li>
  );
}
