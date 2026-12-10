import { useEffect, useState } from "react";
import { getHealth, isDemoMode, onModeChange } from "../api/api.js";
import { InfoIcon } from "./Icons.jsx";

// Two status messages: offline demo mode, and the progress of the first song download from iTunes
export default function DemoBanner() {
  const [demo, setDemo] = useState(isDemoMode());
  const [catalog, setCatalog] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => onModeChange(setDemo), []);

  // Ask the server for the catalogue status, and keep asking every 3 seconds while songs are loading
  useEffect(() => {
    let timer;
    const poll = async () => {
      const health = await getHealth();
      setCatalog(health?.catalog || null);
      if (health?.catalog?.state === "loading") timer = setTimeout(poll, 3000);
    };
    poll();
    return () => clearTimeout(timer);
  }, []);

  const retry = async () => {
    setChecking(true);
    const health = await getHealth();
    setChecking(false);
    if (health) window.location.reload();
  };

  if (demo) {
    return (
      <div className="mx-4 mb-4 flex flex-wrap items-center gap-3 rounded-md border border-yellow-400/40 bg-yellow-400/10 px-4 py-3 text-sm md:mx-8" role="alert">
        <InfoIcon className="text-yellow-300" />
        <p className="flex-1"><strong>Offline demo mode.</strong> The server is not reachable, so accounts, SmartMixes and likes are saved in this browser only.</p>
        <button onClick={retry} disabled={checking} className="rounded-full border border-white/40 px-3 py-1 font-semibold transition hover:scale-105 hover:border-white disabled:opacity-50">
          {checking ? "Checking..." : "Try server again"}
        </button>
      </div>
    );
  }

  if (catalog?.state === "loading") {
    const pct = catalog.total ? Math.round((catalog.loaded / catalog.total) * 100) : 0;
    return (
      <div className="mx-4 mb-4 rounded-md border border-brand/40 bg-brand/10 px-4 py-3 text-sm md:mx-8" role="status">
        <p className="mb-2"><strong>Loading the song catalogue from iTunes:</strong> {catalog.loaded} of {catalog.total}. This happens once and takes about 3 minutes.</p>
        <div className="h-1.5 rounded-full bg-white/10"><div className="h-1.5 rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} /></div>
      </div>
    );
  }
  return null;
}
