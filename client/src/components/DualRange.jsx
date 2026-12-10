// Slider with two handles, for ranges like energy 40 to 80 or years 1990 to 2010
export default function DualRange({ label, min, max, step = 1, value, onChange, format = (v) => v, hints }) {
  const [lo, hi] = value;
  const pct = (v) => ((v - min) / (max - min)) * 100;
  const full = lo === min && hi === max;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className={full ? "text-muted" : "font-bold text-brand"}>{full ? "Any" : `${format(lo)} to ${format(hi)}`}</span>
      </div>
      <div className="dual-range">
        <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-white/15" />
        <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand" style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }} />
        <input type="range" min={min} max={max} step={step} value={lo} aria-label={`${label} minimum`}
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi), hi])} />
        <input type="range" min={min} max={max} step={step} value={hi} aria-label={`${label} maximum`}
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo)])} />
      </div>
      {hints && (
        <div className="mt-1 flex justify-between text-xs text-muted">
          {hints.map((h) => <span key={h}>{h}</span>)}
        </div>
      )}
    </div>
  );
}
