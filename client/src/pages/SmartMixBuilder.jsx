import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api/api.js";
import { useToast } from "../context/ToastContext.jsx";
import { checkRule, defaultValue, quickToRules, QUICK_DEFAULT, TEMPLATES, YEAR_MIN, YEAR_MAX } from "../utils/ruleEngine.js";
import { COVER_STYLES, SORT_OPTIONS } from "../utils/theme.js";
import MultiSelect from "../components/MultiSelect.jsx";
import DualRange from "../components/DualRange.jsx";
import RuleRow from "../components/RuleRow.jsx";
import PreviewPanel from "../components/PreviewPanel.jsx";
import TagInput from "../components/TagInput.jsx";
import CoverArt from "../components/CoverArt.jsx";
import Loader from "../components/Loader.jsx";
import { SparkIcon, PlusIcon } from "../components/Icons.jsx";

const MAX_RULES = 10;
const field = "w-full rounded-md border bg-elevated px-3 py-2.5 text-white placeholder:text-muted transition focus:outline-hidden";
const card = "space-y-5 rounded-xl bg-panel p-5";

function Switch({ checked, onChange, label, hint }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-brand" : "bg-white/20"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </label>
  );
}

// Create page (/smartmix/new) and edit page (/smartmix/:id/edit) share this component
export default function SmartMixBuilder() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const nameRef = useRef(null);

  const [meta, setMeta] = useState({ moods: [], languages: [], genres: [], artists: [] });
  const [details, setDetails] = useState({ name: "", description: "", tags: [], coverStyle: "mosaic" });
  const [mode, setMode] = useState("quick");
  const [quick, setQuick] = useState(QUICK_DEFAULT);
  const [rules, setRules] = useState([{ field: "mood", op: "in", value: ["Romantic"] }]);
  const [matchType, setMatchType] = useState("all");
  const [settings, setSettings] = useState({ limit: 25, sortBy: "best", autoRefresh: true });
  const [preview, setPreview] = useState({ items: [], total: 0, closest: [] });
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(isEdit);

  // The rules that are really used: built from the Quick form, or typed in Advanced mode
  const activeRules = useMemo(() => (mode === "quick" ? quickToRules(quick) : rules), [mode, quick, rules]);
  const effectiveMatch = mode === "quick" ? "all" : matchType;
  const ruleProblem = activeRules.map(checkRule).findIndex(Boolean);

  useEffect(() => {
    api.getMeta().then(setMeta).catch(() => {});
  }, []);

  const applyTemplate = (t, silent = false) => {
    setDetails((d) => ({ ...d, name: t.name, description: t.description, tags: t.tags, coverStyle: t.coverStyle }));
    setQuick(t.quick);
    setMode("quick");
    setSettings((s) => ({ ...s, sortBy: t.sortBy }));
    setErrors({});
    if (!silent) showToast(`"${t.name}" loaded. Change anything you like.`, "info");
  };

  // New SmartMix: read ?template=, ?moods=, ?languages=, ?genres= or ?artists= from the URL (links from other pages)
  useEffect(() => {
    if (isEdit) return;
    const t = TEMPLATES.find((x) => x.id === params.get("template"));
    if (t) return applyTemplate(t, true);
    const from = {};
    ["moods", "languages", "genres", "artists"].forEach((k) => params.get(k) && (from[k] = [params.get(k)]));
    if (Object.keys(from).length) {
      setQuick({ ...QUICK_DEFAULT, ...from });
      setDetails((d) => ({ ...d, name: `${Object.values(from)[0][0]} Mix` }));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Edit mode: load the saved SmartMix into the form
  useEffect(() => {
    if (!id) return;
    api
      .getPlaylist(id)
      .then(({ playlist: p }) => {
        setDetails({ name: p.name, description: p.description || "", tags: p.tags || [], coverStyle: p.coverStyle || "mosaic" });
        setSettings({ limit: p.limit, sortBy: p.sortBy || "best", autoRefresh: p.autoRefresh !== false });
        if (p.mode === "quick" && p.quick) {
          setMode("quick");
          setQuick({ ...QUICK_DEFAULT, ...p.quick });
        } else {
          setMode("advanced");
          setRules(p.rules);
          setMatchType(p.matchType);
        }
      })
      .catch((err) => {
        showToast(err.message, "error");
        navigate("/library");
      })
      .finally(() => setLoadingExisting(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Live preview: wait 400 ms after the last change, then ask the server which songs match
  const previewKey = JSON.stringify([activeRules, effectiveMatch, settings.limit, settings.sortBy === "shuffle" ? "best" : settings.sortBy]);
  useEffect(() => {
    if (activeRules.length === 0) {
      setPreview({ items: [], total: 0, closest: [] });
      setPreviewError("");
      setPreviewLoading(false);
      return;
    }
    if (ruleProblem >= 0) {
      setPreviewError(`Rule ${ruleProblem + 1}: ${checkRule(activeRules[ruleProblem])}`);
      setPreviewLoading(false);
      return;
    }
    let active = true;
    setPreviewError("");
    setPreviewLoading(true);
    const timer = setTimeout(() => {
      api
        .previewPlaylist({ rules: activeRules, matchType: effectiveMatch, limit: settings.limit, sortBy: settings.sortBy === "shuffle" ? "best" : settings.sortBy })
        .then((data) => active && setPreview({ closest: [], ...data }))
        .catch((err) => active && setPreviewError(err.message))
        .finally(() => active && setPreviewLoading(false));
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [previewKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const setQ = (key, value) => setQuick((q) => ({ ...q, [key]: value }));
  const setD = (key, value) => {
    setDetails((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // Switching modes keeps the user's choices: Quick choices become editable Advanced rules
  const switchMode = (m) => {
    if (m === mode) return;
    if (m === "advanced") {
      const r = quickToRules(quick);
      setRules(r.length ? r : [{ field: "mood", op: "in", value: [meta.moods[0]?.name || "Romantic"] }]);
      setMatchType("all");
    }
    setMode(m);
  };

  const useAny = () => {
    setRules(activeRules);
    setMatchType("any");
    setMode("advanced");
    showToast("Switched to \"match any rule\" in Advanced mode", "info");
  };

  const updateRule = (i, r) => setRules(rules.map((x, k) => (k === i ? r : x)));
  const removeRule = (i) => setRules(rules.filter((_, k) => k !== i));
  const addRule = () => setRules([...rules, { field: "language", op: "in", value: defaultValue("language", "in", meta) }]);

  const validate = () => {
    const e = {};
    const name = details.name.trim();
    if (!name) e.name = "Give your SmartMix a name";
    else if (name.length < 3) e.name = "Name must be at least 3 characters";
    else if (name.length > 60) e.name = "Name must be 60 characters or less";
    if (details.description.length > 200) e.description = "Description can be at most 200 characters";
    if (activeRules.length === 0) e.rules = "Pick at least one mood, language, genre or artist, or move a slider";
    else if (ruleProblem >= 0) e.rules = `Rule ${ruleProblem + 1}: ${checkRule(activeRules[ruleProblem])}`;
    else if (!previewLoading && preview.total === 0) e.rules = "No songs match yet. Loosen a choice, or use the closest matches on the right.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      showToast("Please fix the highlighted parts of the form", "error");
      if (found.name) nameRef.current?.focus();
      return;
    }
    setSaving(true);
    const body = {
      ...details, name: details.name.trim(), mode, quick: mode === "quick" ? quick : null,
      matchType: effectiveMatch, rules: activeRules, ...settings,
    };
    try {
      const res = isEdit ? await api.updatePlaylist(id, body) : await api.createPlaylist(body);
      showToast(`"${res.playlist.name}" ${isEdit ? "updated" : "created"} with ${res.items.length} songs`);
      navigate(`/playlist/${res.playlist._id}`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loadingExisting) return <Loader rows={8} />;
  const previewCovers = preview.items.slice(0, 4).map((i) => i.track.cover);

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold tracking-widest text-brand uppercase"><SparkIcon size={16} /> SmartMix</p>
          <h1 className="text-4xl font-extrabold">{isEdit ? "Edit SmartMix" : "Create a SmartMix"}</h1>
          <p className="text-muted">Describe the playlist you want. The preview on the right updates as you go.</p>
        </div>
        <div className="flex rounded-full bg-panel p-1" role="tablist" aria-label="Builder mode">
          {[["quick", "Quick build"], ["advanced", "Advanced rules"]].map(([m, label]) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => switchMode(m)}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${mode === m ? "bg-white text-black" : "text-muted hover:text-white"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {!isEdit && (
        <section aria-label="Templates">
          <p className="mb-2 text-sm text-muted">Start from a template:</p>
          <div className="flex flex-wrap gap-2">
            {TEMPLATES.map((t) => (
              <button key={t.id} type="button" onClick={() => applyTemplate(t)}
                className={`rounded-full bg-linear-to-r px-4 py-2 text-sm font-bold transition hover:scale-105 hover:shadow-lg ${COVER_STYLES[t.coverStyle].className}`}>
                {t.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* 1. Details */}
          <section className={card}>
            <h2 className="text-lg font-bold">1. Details</h2>
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-semibold">Name <span className="text-red-400">*</span></label>
              <input id="name" ref={nameRef} value={details.name} onChange={(e) => setD("name", e.target.value)} maxLength={60}
                placeholder="For example: Late Night Drive" aria-invalid={Boolean(errors.name)}
                className={`${field} ${errors.name ? "border-red-500" : "border-white/15 hover:border-white/40 focus:border-brand"}`} />
              {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="description" className="mb-1 block text-sm font-semibold">Description</label>
              <textarea id="description" rows={2} value={details.description} onChange={(e) => setD("description", e.target.value)}
                placeholder="What is this mix for?" className={`${field} resize-none ${errors.description ? "border-red-500" : "border-white/15 focus:border-brand"}`} />
              <p className={`text-right text-xs ${details.description.length > 200 ? "text-red-400" : "text-muted"}`}>{details.description.length}/200</p>
            </div>
            <TagInput tags={details.tags} setTags={(t) => setD("tags", t)} />
            <div>
              <p className="mb-2 text-sm font-semibold">Cover style</p>
              <div className="flex flex-wrap gap-3">
                {Object.entries(COVER_STYLES).map(([key, s]) => (
                  <button key={key} type="button" onClick={() => setD("coverStyle", key)} aria-pressed={details.coverStyle === key} title={s.label}
                    className={`rounded-lg p-0.5 transition hover:scale-110 ${details.coverStyle === key ? "ring-2 ring-brand" : "ring-1 ring-white/10"}`}>
                    <CoverArt covers={previewCovers} coverStyle={key} name="" className="h-14 w-14" />
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 2. Songs */}
          <section className={card}>
            <h2 className="text-lg font-bold">2. Which songs?</h2>
            {mode === "quick" ? (
              <>
                <p className="-mt-3 text-sm text-muted">Pick as many as you like. Songs must fit every group you use (for example: Romantic <em>and</em> Hindi).</p>
                <MultiSelect label="Moods" options={meta.moods} selected={quick.moods} onChange={(v) => setQ("moods", v)} />
                <MultiSelect label="Languages" options={meta.languages} selected={quick.languages} onChange={(v) => setQ("languages", v)} />
                <MultiSelect label="Genres" options={meta.genres} selected={quick.genres} onChange={(v) => setQ("genres", v)} />
                <MultiSelect label="Artists" options={meta.artists} selected={quick.artists} onChange={(v) => setQ("artists", v)} searchable limit={14} />
                <DualRange label="Energy" min={0} max={100} value={quick.energy} onChange={(v) => setQ("energy", v)} hints={["Calm", "Balanced", "High energy"]} />
                <DualRange label="Release years" min={YEAR_MIN} max={YEAR_MAX} value={quick.years} onChange={(v) => setQ("years", v)} hints={[`${YEAR_MIN}`, "1990", `${YEAR_MAX}`]} />
                <Switch label="Only songs I liked" hint="Use your Liked Songs as the pool" checked={quick.likedOnly} onChange={(v) => setQ("likedOnly", v)} />
                <label className="flex items-center justify-between gap-4 text-sm">
                  <span><span className="block font-semibold">Skip songs I played recently</span><span className="text-xs text-muted">Keeps the mix fresh</span></span>
                  <select value={quick.skipRecentDays} onChange={(e) => setQ("skipRecentDays", Number(e.target.value))} className="rounded-md border border-white/15 bg-elevated px-3 py-2">
                    <option value={0}>Off</option>
                    {[1, 3, 7, 14, 30].map((d) => <option key={d} value={d}>Last {d} {d === 1 ? "day" : "days"}</option>)}
                  </select>
                </label>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3 text-sm" role="radiogroup" aria-label="How rules are combined">
                  <span className="text-muted">Songs must match</span>
                  {[["all", "all rules"], ["any", "any rule"]].map(([v, label]) => (
                    <label key={v} className={`cursor-pointer rounded-full px-4 py-1.5 font-bold transition hover:scale-105 ${matchType === v ? "bg-brand text-black" : "bg-white/10"}`}>
                      <input type="radio" name="matchType" value={v} checked={matchType === v} onChange={() => setMatchType(v)} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </div>
                <ul className="space-y-2">
                  {rules.map((r, i) => (
                    <RuleRow key={i} index={i} rule={r} meta={meta} error={checkRule(r)} onChange={updateRule} onRemove={removeRule} canRemove={rules.length > 1} />
                  ))}
                </ul>
                <button type="button" onClick={addRule} disabled={rules.length >= MAX_RULES}
                  className="flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-bold transition hover:scale-105 hover:border-white disabled:opacity-40">
                  <PlusIcon size={16} /> Add rule {rules.length >= MAX_RULES && "(limit reached)"}
                </button>
              </>
            )}
            {errors.rules && <p className="rounded-md bg-red-500/10 p-3 text-sm text-red-300" role="alert">{errors.rules}</p>}
          </section>

          {/* 3. Settings */}
          <section className={card}>
            <h2 className="text-lg font-bold">3. Playlist settings</h2>
            <div>
              <label htmlFor="limit" className="mb-1 flex justify-between text-sm font-semibold">Maximum songs <span className="text-brand">{settings.limit}</span></label>
              <input id="limit" type="range" min="5" max="50" step="5" value={settings.limit} className="slider w-full"
                onChange={(e) => setSettings({ ...settings, limit: Number(e.target.value) })} style={{ "--fill": `${((settings.limit - 5) / 45) * 100}%` }} />
            </div>
            <label className="flex items-center justify-between gap-4 text-sm">
              <span className="font-semibold">Song order</span>
              <select value={settings.sortBy} onChange={(e) => setSettings({ ...settings, sortBy: e.target.value })} className="rounded-md border border-white/15 bg-elevated px-3 py-2">
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
            <Switch label="Auto refresh" hint="Runs the rules again when you open the mix (at most every 6 hours)" checked={settings.autoRefresh} onChange={(v) => setSettings({ ...settings, autoRefresh: v })} />
          </section>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="rounded-full bg-brand px-8 py-3 font-bold text-black transition hover:scale-105 hover:bg-brand-light disabled:opacity-50">
              {saving ? "Saving..." : isEdit ? "Save changes" : "Create SmartMix"}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="rounded-full border border-white/30 px-6 py-3 font-bold transition hover:scale-105 hover:border-white">Cancel</button>
          </div>
        </form>

        <div className="space-y-4 xl:sticky xl:top-20">
          <div className="flex items-center gap-4 rounded-xl bg-panel p-4">
            <CoverArt covers={previewCovers} coverStyle={details.coverStyle} name={details.name || "Your SmartMix"} className="h-24 w-24 shrink-0 shadow-xl" textSize="text-sm" />
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-widest text-muted uppercase">Preview</p>
              <p className="truncate text-xl font-extrabold">{details.name || "Your SmartMix"}</p>
              <p className="text-sm text-muted">{preview.items.length} songs · {SORT_OPTIONS.find((o) => o.value === settings.sortBy)?.label}</p>
            </div>
          </div>
          <PreviewPanel rules={activeRules} items={preview.items} total={preview.total} closest={preview.closest} loading={previewLoading} error={previewError}
            emptyHint="Pick a mood, a language, an artist or move a slider to see matching songs here." onUseAny={useAny} />
        </div>
      </div>
    </div>
  );
}
