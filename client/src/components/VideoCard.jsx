import { Link } from "react-router-dom";
import { mediaUrl } from "../utils/format.js";
import { PlayIcon } from "./Icons.jsx";

// Pass "to" to make the card a link (Home page), or "onSelect" to make it a button (Videos page)
export default function VideoCard({ video, active, onSelect, to }) {
  const Tag = to ? Link : "button";
  return (
    <Tag
      to={to}
      onClick={to ? undefined : () => onSelect(video)}
      className={`lift group w-full rounded-lg p-3 text-left ${active ? "bg-card ring-2 ring-brand" : "bg-panel hover:bg-card"}`}
      aria-label={`Watch ${video.title}`}
      aria-current={active ? "true" : undefined}
    >
      <div className="relative mb-3 overflow-hidden rounded-md">
        <img src={mediaUrl(video.poster)} alt="" className="aspect-video w-full object-cover transition duration-300 group-hover:scale-110" loading="lazy" />
        <span className="absolute inset-0 grid place-items-center bg-black/30 opacity-0 transition group-hover:opacity-100">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-brand text-black shadow-xl transition group-hover:scale-110"><PlayIcon /></span>
        </span>
        <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 text-xs">Preview</span>
      </div>
      <h3 className="truncate font-bold">{video.title}</h3>
      <p className="truncate text-sm text-muted">{video.artist}</p>
    </Tag>
  );
}
