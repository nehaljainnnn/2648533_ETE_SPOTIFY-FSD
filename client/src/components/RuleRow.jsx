import { RULE_FIELDS, OP_LABELS, defaultValue } from "../utils/ruleEngine.js";
import { CloseIcon } from "./Icons.jsx";

const input = "rounded-md border border-white/15 bg-elevated px-3 py-2 text-sm text-white focus:border-brand focus:outline-hidden";

// One advanced rule: [field] [condition] [value] [remove]
export default function RuleRow({ rule, index, meta, error, onChange, onRemove, canRemove }) {
  const def = RULE_FIELDS[rule.field];
  const listFor = { mood: meta.moods, language: meta.languages, genre: meta.genres, artist: meta.artists }[rule.field] || [];
  const names = listFor.map((x) => x.name);

  const changeField = (field) => {
    const op = RULE_FIELDS[field].ops[0];
    onChange(index, { field, op, value: defaultValue(field, op, meta) });
  };
  const changeOp = (op) => onChange(index, { ...rule, op, value: defaultValue(rule.field, op, meta) });
  const setValue = (value) => onChange(index, { ...rule, value });
  const num = (v) => (v === "" ? "" : Number(v));

  let valueInput;
  if (rule.op === "in") {
    valueInput = (
      <div className="flex max-h-36 w-full flex-wrap gap-1.5 overflow-y-auto">
        {names.map((n) => {
          const on = rule.value.includes(n);
          return (
            <button type="button" key={n} aria-pressed={on} onClick={() => setValue(on ? rule.value.filter((x) => x !== n) : [...rule.value, n])}
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition hover:scale-105 ${on ? "border-brand bg-brand text-black" : "border-white/15 hover:border-white/40"}`}>
              {n}
            </button>
          );
        })}
      </div>
    );
  } else if (def.type === "text") {
    valueInput = (
      <select value={rule.value} onChange={(e) => setValue(e.target.value)} className={input} aria-label={`Rule ${index + 1} value`}>
        {names.map((n) => <option key={n}>{n}</option>)}
      </select>
    );
  } else if (def.type === "artist" || def.type === "string") {
    valueInput = (
      <>
        <input value={rule.value} onChange={(e) => setValue(e.target.value)} list={def.type === "artist" ? "artist-names" : undefined}
          placeholder={def.type === "artist" ? "e.g. Arijit" : "e.g. Dil"} className={`${input} w-48`} aria-label={`Rule ${index + 1} value`} />
        {def.type === "artist" && <datalist id="artist-names">{names.map((n) => <option key={n} value={n} />)}</datalist>}
      </>
    );
  } else if (def.type === "bool") {
    valueInput = (
      <select value={String(rule.value)} onChange={(e) => setValue(e.target.value === "true")} className={input} aria-label={`Rule ${index + 1} value`}>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    );
  } else if (rule.op === "between") {
    valueInput = (
      <span className="flex items-center gap-2 text-sm">
        <input type="number" min={def.min} max={def.max} value={rule.value[0]} onChange={(e) => setValue([num(e.target.value), rule.value[1]])} className={`${input} w-24`} aria-label="From" />
        and
        <input type="number" min={def.min} max={def.max} value={rule.value[1]} onChange={(e) => setValue([rule.value[0], num(e.target.value)])} className={`${input} w-24`} aria-label="To" />
        {def.unit && <span className="text-muted">{def.unit}</span>}
      </span>
    );
  } else {
    valueInput = (
      <span className="flex items-center gap-2 text-sm">
        <input type="number" min={def.min} max={def.max} value={rule.value} onChange={(e) => setValue(num(e.target.value))} className={`${input} w-24`} aria-label={`Rule ${index + 1} value`} aria-invalid={Boolean(error)} />
        {def.unit && <span className="text-muted">{def.unit}</span>}
      </span>
    );
  }

  return (
    <li className={`fade-up rounded-lg border p-3 transition ${error ? "border-red-500/60 bg-red-500/5" : "border-white/10 bg-white/5 hover:border-white/25"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10 text-xs font-bold">{index + 1}</span>
        <select value={rule.field} onChange={(e) => changeField(e.target.value)} className={input} aria-label={`Rule ${index + 1} field`}>
          {Object.entries(RULE_FIELDS).map(([key, d]) => <option key={key} value={key}>{d.label}</option>)}
        </select>
        <select value={rule.op} onChange={(e) => changeOp(e.target.value)} className={input} aria-label={`Rule ${index + 1} condition`}>
          {def.ops.map((op) => <option key={op} value={op}>{OP_LABELS[op]}</option>)}
        </select>
        {rule.op !== "in" && valueInput}
        {canRemove && (
          <button type="button" onClick={() => onRemove(index)} className="ml-auto rounded-full p-1.5 text-muted transition hover:scale-110 hover:bg-white/10 hover:text-white" aria-label={`Remove rule ${index + 1}`}>
            <CloseIcon size={16} />
          </button>
        )}
      </div>
      {rule.op === "in" && <div className="mt-3 pl-8">{valueInput}</div>}
      {error && <p className="mt-2 pl-8 text-sm text-red-400">{error}</p>}
    </li>
  );
}
