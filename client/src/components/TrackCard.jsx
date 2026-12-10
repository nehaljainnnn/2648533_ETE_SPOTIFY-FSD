import { Link } from "react-router-dom";
import { usePlayer } from "../context/PlayerContext.jsx";
import { useFeedback } from "../context/FeedbackContext.jsx";
import { artistLink, mediaUrl } from "../utils/format.js";
import { PlayIcon, PauseIcon, HeartIcon } from "./Icons.jsx";
import Equalizer from "./Equalizer.jsx";

// Square song card. Lifts on hover, the cover zooms and a green play button pops up.
export default function TrackCard({ track, list, rank, source = "", className = "" }) {
  const { current, isPlaying, playTrack, togglePlay } = usePlayer();
  const { feedback, giveFeedback } = useFeedback();
  const isCurrent = current?._id === track._id;
  const showPause = isCurrent && isPlaying;
  const liked = feedback[track._id] === "like";

  return (
    <article className={`lift group relative rounded-lg bg-panel p-3 hover:bg-card ${className}`}>
      <div className="relative mb-3 overflow-hidden rounded-md shadow-lg">
        <img src={mediaUrl(track.cover)} alt={`Cover art for ${track.title}`} className="aspect-square w-full object-cover transition duration-300 group-hover:scale-110" loading="lazy" />
        {rank && <span className="absolute top-2 left-2 rounded-md bg-black/75 px-2 py-0.5 text-sm font-extrabold">#{rank}</span>}
        <button
          onClick={(e) => {
            e.stopPropagation();
            giveFeedback(track._id, "like");
          }}
          className={`absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 transition hover:scale-110 ${
            liked ? "text-brand opacity-100" : "text-white opacity-0 group-hover:opacity-100"
          }`}
          aria-label={liked ? "Remove from Liked Songs" : "Like"}
          aria-pressed={liked}
        >
          <HeartIcon filled={liked} size={16} />
        </button>
        <button
          onClick={() => (isCurrent ? togglePlay() : playTrack(track, list, source))}
          className={`absolute right-2 bottom-2 grid h-12 w-12 place-items-center rounded-full bg-brand text-black shadow-xl transition hover:scale-110 hover:bg-brand-light ${
            showPause ? "opacity-100" : "translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100"
          }`}
          aria-label={showPause ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          {showPause ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
        </button>
      </div>
      <h3 className={`flex items-center gap-2 truncate font-bold ${isCurrent ? "text-brand" : ""}`}>
        {isCurrent && <Equalizer playing={isPlaying} bars={3} className="h-3" />}
        <span className="truncate">{track.title}</span>
      </h3>
      <Link to={artistLink(track.artists?.[0] || track.artist)} className="block truncate text-sm text-muted hover:text-white hover:underline">
        {track.artist}
      </Link>
      <p className="mt-1 text-xs text-muted/80">{track.mood} · {track.year}</p>
    </article>
  );
}
