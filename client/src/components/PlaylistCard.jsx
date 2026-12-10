import { Link } from "react-router-dom";
import CoverArt from "./CoverArt.jsx";
import { formatLength } from "../utils/format.js";

// One SmartMix in a grid. Lifts on hover.
export default function PlaylistCard({ playlist }) {
  return (
    <Link to={`/playlist/${playlist._id}`} className="lift group block rounded-lg bg-panel p-3 hover:bg-card">
      <div className="relative mb-3">
        <CoverArt covers={playlist.covers} coverStyle={playlist.coverStyle} name={playlist.name} className="aspect-square w-full shadow-lg transition duration-300 group-hover:brightness-110" />
      </div>
      <div className="flex items-center gap-2">
        <h3 className="truncate font-bold">{playlist.name}</h3>
        <span className="shrink-0 rounded-sm bg-brand px-1.5 text-[10px] font-extrabold text-black uppercase">Smart</span>
      </div>
      <p className="truncate text-sm text-muted">{playlist.trackCount} songs · {formatLength(playlist.totalSeconds)}</p>
      {playlist.tags?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {playlist.tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-muted">#{t}</span>
          ))}
        </div>
      )}
    </Link>
  );
}
