import TrackRow from "./TrackRow.jsx";
import Loader from "./Loader.jsx";
import { describeRule } from "../utils/ruleEngine.js";

// Live list of songs that match the current rules, with a fallback list of closest matches
export default function PreviewPanel({ rules, items, total, closest = [], loading, error, emptyHint, onUseAny }) {
  const list = items.map((i) => i.track);

  return (
    <section className="rounded-xl bg-panel p-4 shadow-xl" aria-label="Live preview" aria-busy={loading}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Live preview</h2>
        {!loading && !error && rules.length > 0 && (
          <span className={`rounded-full px-3 py-1 text-sm font-bold ${total ? "bg-brand/15 text-brand" : "bg-red-500/15 text-red-300"}`}>
            {total ? `${total} songs match` : "No exact matches"}
          </span>
        )}
      </div>

      {rules.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {rules.map((r, i) => (
            <span key={i} className="rounded-full bg-white/10 px-2.5 py-1 text-xs">{describeRule(r)}</span>
          ))}
        </div>
      )}

      {rules.length === 0 && <p className="rounded-lg bg-white/5 p-4 text-sm text-muted">{emptyHint}</p>}
      {loading && <Loader rows={6} />}
      {!loading && error && <p className="rounded-md bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

      {!loading && !error && rules.length > 0 && items.length === 0 && (
        <div className="space-y-3">
          <p className="rounded-lg bg-white/5 p-3 text-sm">
            No song matches <strong>every</strong> rule.{" "}
            {closest.length ? "These songs match some of them. You can switch to \"any rule\" or loosen a slider." : "Try removing a rule or widening a range."}
          </p>
          {closest.length > 0 && (
            <>
              <button type="button" onClick={onUseAny} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition hover:scale-105">
                Switch to "match any rule"
              </button>
              <p className="text-xs font-bold tracking-widest text-muted uppercase">Closest matches</p>
              <ul className="space-y-1">
                {closest.map(({ track, reasons, score }, i) => (
                  <TrackRow key={track._id} track={track} index={i} list={closest.map((c) => c.track)} reasons={reasons} score={score} compact />
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <ul className="max-h-[34rem] space-y-1 overflow-y-auto pr-1">
          {items.map(({ track, reasons, score }, i) => (
            <TrackRow key={track._id} track={track} index={i} list={list} reasons={reasons} score={score} source="SmartMix preview" compact />
          ))}
        </ul>
      )}
    </section>
  );
}
