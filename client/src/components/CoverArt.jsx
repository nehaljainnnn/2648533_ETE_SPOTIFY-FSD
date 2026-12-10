import { mediaUrl } from "../utils/format.js";
import { COVER_STYLES } from "../utils/theme.js";
import { Logo } from "./Icons.jsx";

// Artwork for a SmartMix. The parent decides the size (for example "h-48 w-48" or "aspect-square w-full").
// "mosaic" shows four song covers; the colour styles show a gradient with the playlist name on it.
export default function CoverArt({ covers = [], coverStyle = "mosaic", name = "", className = "", rounded = "rounded-md", textSize = "text-lg" }) {
  const box = `relative overflow-hidden ${rounded} ${className}`;

  if (coverStyle === "mosaic" || !COVER_STYLES[coverStyle]) {
    if (covers.length >= 4) {
      return (
        <div className={`${box} grid grid-cols-2 grid-rows-2`}>
          {covers.slice(0, 4).map((c, i) => (
            <img key={i} src={mediaUrl(c)} alt="" className="h-full w-full object-cover" />
          ))}
        </div>
      );
    }
    if (covers.length > 0) {
      return (
        <div className={box}>
          <img src={mediaUrl(covers[0])} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      );
    }
    return (
      <div className={`${box} grid place-items-center bg-linear-to-br from-zinc-700 to-zinc-900`}>
        <Logo size={40} />
      </div>
    );
  }

  return (
    <div className={`${box} bg-linear-to-br ${COVER_STYLES[coverStyle].className}`}>
      {covers[0] && (
        <img src={mediaUrl(covers[0])} alt="" className="absolute -right-[12%] -bottom-[12%] h-3/5 w-3/5 rotate-12 rounded-md object-cover opacity-90 shadow-2xl" />
      )}
      <div className="absolute inset-0 flex flex-col justify-between p-[8%]">
        <span className="text-[10px] font-extrabold tracking-widest text-white/80 uppercase">SmartMix</span>
        <span className={`line-clamp-3 leading-tight font-extrabold break-words text-white drop-shadow ${textSize}`}>
          {name}
        </span>
      </div>
    </div>
  );
}
