// Animated bars that move only while music is playing
export default function Equalizer({ playing = true, bars = 4, className = "h-4", color = "bg-brand" }) {
  const speeds = ["0.8s", "1.1s", "0.7s", "1.3s", "0.95s", "1.2s", "0.75s", "1.05s"];
  return (
    <span className={`inline-flex items-end gap-[3px] ${className} ${playing ? "" : "eq-paused"}`} aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <span key={i} className={`eq-bar block h-full w-[3px] rounded-full ${color}`} style={{ animationDuration: speeds[i % speeds.length], animationDelay: `${i * 0.12}s` }} />
      ))}
    </span>
  );
}
