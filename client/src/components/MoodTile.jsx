import { Link } from "react-router-dom";
import { browseLink, mediaUrl } from "../utils/format.js";
import { styleFor } from "../utils/theme.js";

// Coloured tile for a mood, genre or language. The cover tilts out on hover, like Spotify's browse tiles.
export default function MoodTile({ type, item, size = "md" }) {
  return (
    <Link
      to={browseLink(type, item.name)}
      className={`group relative block overflow-hidden rounded-lg bg-linear-to-br p-4 transition duration-200 hover:scale-[1.04] hover:shadow-2xl ${styleFor(type, item.name)} ${
        size === "lg" ? "h-40" : "h-28"
      }`}
    >
      <h3 className="relative z-10 text-xl font-extrabold drop-shadow">{item.name}</h3>
      <p className="relative z-10 text-sm text-white/80">{item.count} songs</p>
      {item.cover && (
        <img
          src={mediaUrl(item.cover)}
          alt=""
          className="absolute -right-4 -bottom-3 h-20 w-20 rotate-[25deg] rounded-md object-cover shadow-2xl transition duration-300 group-hover:rotate-[12deg] group-hover:scale-110"
          loading="lazy"
        />
      )}
    </Link>
  );
}
