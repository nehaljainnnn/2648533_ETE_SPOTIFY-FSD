import { useState } from "react";
import { CheckIcon, SearchIcon } from "./Icons.jsx";

// Clickable chips for picking several values (moods, languages, artists...).
// options: [{ name, count }]. With searchable=true a filter box is shown above long lists.
export default function MultiSelect({ label, options = [], selected = [], onChange, searchable = false, limit = 12 }) {
  const [filter, setFilter] = useState("");
  const [showAll, setShowAll] = useState(false);

  const toggle = (name) => onChange(selected.includes(name) ? selected.filter((x) => x !== name) : [...selected, name]);
  const visible = options.filter((o) => o.name.toLowerCase().includes(filter.toLowerCase()));
  const shown = showAll || filter ? visible : visible.slice(0, limit);

  return (
    <fieldset>
      <legend className="mb-2 flex w-full items-center justify-between text-sm font-semibold">
        <span>{label}</span>
        {selected.length > 0 && (
          <button type="button" onClick={() => onChange([])} className="text-xs font-normal text-muted hover:text-white hover:underline">
            Clear ({selected.length})
          </button>
        )}
      </legend>
      {searchable && (
        <div className="relative mb-2">
          <SearchIcon size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={`Find ${label.toLowerCase()}`}
            aria-label={`Find ${label.toLowerCase()}`}
            className="w-full rounded-md border border-white/15 bg-elevated py-1.5 pr-3 pl-8 text-sm focus:border-brand focus:outline-hidden"
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {shown.map((o) => {
          const on = selected.includes(o.name);
          return (
            <button
              type="button"
              key={o.name}
              onClick={() => toggle(o.name)}
              aria-pressed={on}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition hover:scale-105 active:scale-95 ${
                on ? "border-brand bg-brand text-black" : "border-white/15 bg-white/5 hover:border-white/40 hover:bg-white/10"
              }`}
            >
              {on && <CheckIcon size={14} />}
              {o.name}
              {o.count !== undefined && <span className={on ? "text-black/60" : "text-muted"}>{o.count}</span>}
            </button>
          );
        })}
        {!filter && visible.length > limit && (
          <button type="button" onClick={() => setShowAll((s) => !s)} className="rounded-full px-3 py-1.5 text-sm text-muted hover:text-white hover:underline">
            {showAll ? "Show less" : `+${visible.length - limit} more`}
          </button>
        )}
        {shown.length === 0 && <p className="text-sm text-muted">Nothing found</p>}
      </div>
    </fieldset>
  );
}
