import { Link } from "react-router-dom";
import { usePlayer } from "../context/PlayerContext.jsx";
import { artistLink, mediaUrl } from "../utils/format.js";
import Equalizer from "./Equalizer.jsx";
import { PlayIcon } from "./Icons.jsx";

// Numbered row for the Top 10 chart on the Home page
export default function ChartRow({ track, rank, list }) {
  const { current, isPlaying, playTrack } = usePlayer();
  const isCurrent = current?._id === track._id;
  return (
    <li>
      <div role="button" tabIndex={0} onClick={() => playTrack(track, list, "Top 10 this week")} onKeyDown={(e) => e.key === "Enter" && playTrack(track, list, "Top 10 this week")}
        className="group flex w-full cursor-pointer items-center gap-4 rounded-lg p-2 text-left transition hover:translate-x-1 hover:bg-white/10" aria-label={`Play ${track.title}`}>
        <span className="w-8 text-center text-2xl font-extrabold text-white/30 group-hover:text-brand">{rank}</span>
        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded">
          <img src={mediaUrl(track.cover)} alt="" className="h-full w-full object-cover" loading="lazy" />
          <span className="absolute inset-0 grid place-items-center bg-black/50 opacity-0 transition group-hover:opacity-100"><PlayIcon size={18} /></span>
        </span>
        <span className="min-w-0 flex-1">
          <span className={`flex items-center gap-2 truncate font-bold ${isCurrent ? "text-brand" : ""}`}>
            {isCurrent && <Equalizer playing={isPlaying} bars={3} className="h-3" />}
            <span className="truncate">{track.title}</span>
          </span>
          <Link to={artistLink(track.artists?.[0] || track.artist)} onClick={(e) => e.stopPropagation()} className="block truncate text-sm text-muted hover:text-white hover:underline">
            {track.artist}
          </Link>
        </span>
        <span className="hidden text-sm text-muted sm:block">{track.playCount || 0} plays</span>
      </div>
    </li>
  );
}
