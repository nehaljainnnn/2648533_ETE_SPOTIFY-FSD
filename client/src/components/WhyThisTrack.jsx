import { useEffect, useRef, useState } from "react";
import { InfoIcon } from "./Icons.jsx";

// "Why?" chip. Shows the match score and which rules the song matched.
export default function WhyThisTrack({ reasons = [], score }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!reasons.length) return null;

  return (
    <div className="relative inline-block" ref={boxRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className="flex items-center gap-1 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand transition hover:scale-105 hover:bg-brand/30"
        aria-expanded={open}
        aria-label="Why was this song picked?"
      >
        <InfoIcon size={12} /> Why?
      </button>
      {open && (
        <div className="fade-up absolute right-0 z-40 mt-2 w-64 rounded-lg border border-white/10 bg-[#2a2a2a] p-4 text-sm shadow-2xl" role="dialog" aria-label="Reasons">
          {score !== undefined && (
            <div className="mb-3">
              <div className="mb-1 flex justify-between text-xs text-muted">
                <span>Match</span>
                <span className="font-bold text-white">{score}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10">
                <div className="h-1.5 rounded-full bg-brand" style={{ width: `${score}%` }} />
              </div>
            </div>
          )}
          <p className="mb-2 font-bold">Picked because:</p>
          <ul className="space-y-1.5">
            {reasons.map((r) => (
              <li key={r} className="flex gap-2 text-muted">
                <span className="text-brand">✓</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
