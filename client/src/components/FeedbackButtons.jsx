import { useFeedback } from "../context/FeedbackContext.jsx";
import { HeartIcon, ThumbDownIcon, EyeOffIcon } from "./Icons.jsx";

const BUTTONS = [
  { type: "like", label: "Like", tip: "Add to Liked Songs", icon: HeartIcon, on: "text-brand bg-brand/15" },
  { type: "dislike", label: "Dislike", tip: "Not for me: skip in SmartMixes", icon: ThumbDownIcon, on: "text-red-400 bg-red-500/15" },
  { type: "hide", label: "Hide", tip: "Never show this song in SmartMixes", icon: EyeOffIcon, on: "text-yellow-300 bg-yellow-400/15" },
];

// Like / dislike / hide. size="lg" shows text labels (used on Now Playing).
export default function FeedbackButtons({ trackId, onChange, only, size = "md" }) {
  const { feedback, giveFeedback } = useFeedback();
  const current = feedback[trackId];
  const list = only ? BUTTONS.filter((b) => only.includes(b.type)) : BUTTONS;

  const click = async (e, type) => {
    e.stopPropagation(); // do not also start the song
    const result = await giveFeedback(trackId, type);
    onChange?.(type, result);
  };

  return (
    <div className="flex items-center gap-1">
      {list.map(({ type, label, tip, icon: Icon, on }) => {
        const active = current === type;
        return (
          <button
            key={type}
            onClick={(e) => click(e, type)}
            aria-label={label}
            aria-pressed={active}
            className={`group/tip relative flex items-center gap-2 rounded-full transition hover:scale-110 active:scale-95 ${
              size === "lg" ? "border border-white/15 px-4 py-2 text-sm font-bold" : "p-2"
            } ${active ? on : "text-muted hover:bg-white/10 hover:text-white"}`}
          >
            <Icon filled={active && type !== "hide"} size={size === "lg" ? 20 : 18} />
            {size === "lg" && <span>{active ? `${label}d` : label}</span>}
            {size !== "lg" && (
              <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 -translate-x-1/2 rounded bg-white px-2 py-1 text-xs font-semibold whitespace-nowrap text-black opacity-0 shadow-lg transition group-hover/tip:opacity-100">
                {tip}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
