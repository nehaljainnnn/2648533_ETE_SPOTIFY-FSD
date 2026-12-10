import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api.js";
import { usePlayer } from "../context/PlayerContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { artistLink, mediaUrl } from "../utils/format.js";
import Loader from "../components/Loader.jsx";

function Tile({ label, value, note }) {
  return (
    <div className="lift rounded-xl bg-panel p-5 hover:bg-card">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-4xl font-extrabold">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

// Horizontal bars drawn with divs
function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map((r) => r.plays));
  return (
    <section className="rounded-xl bg-panel p-5">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {rows.length === 0 ? <p className="text-sm text-muted">No plays yet.</p> : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.name} className="group grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm">
              <span className="truncate text-muted group-hover:text-white">{r.name}</span>
              <span className="h-3 rounded-full bg-white/10">
                <span className="block h-3 rounded-full bg-brand transition-all group-hover:bg-brand-light" style={{ width: `${(r.plays / max) * 100}%` }} />
              </span>
              <span className="text-right font-semibold">{r.plays}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const { playTrack } = usePlayer();
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([api.getStats(), api.getHistory(10)])
      .then(([s, h]) => { setStats(s); setHistory(h); })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="mt-6 rounded-md bg-red-500/10 p-4 text-red-300">{error}</p>;
  if (!stats) return <Loader rows={8} />;
  const { totals, byMood, byLanguage, topTracks, topArtists, last7 } = stats;
  const maxDay = Math.max(1, ...last7.map((d) => d.plays));

  return (
    <div className="space-y-6 pt-2">
      <div>
        <h1 className="text-3xl font-extrabold">Listening Stats</h1>
        <p className="text-muted">{user.name}'s activity, worked out from your play history in the database.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Tile label="Songs played" value={totals.plays} note={`${totals.minutes} minutes of previews`} />
        <Tile label="Different songs" value={totals.uniqueSongs} note={`out of ${totals.catalogue} in the catalogue`} />
        <Tile label="Liked" value={totals.liked} note={`${totals.disliked} disliked · ${totals.hidden} hidden`} />
        <Tile label="SmartMixes" value={totals.playlists} note="rule based playlists" />
        <Tile label="This week" value={last7.reduce((s, d) => s + d.plays, 0)} note="plays in the last 7 days" />
      </div>

      {totals.plays === 0 && (
        <p className="rounded-lg bg-brand/10 p-4 text-sm">Play a few songs and come back. The charts below fill up as you listen. <Link to="/" className="font-bold underline">Go to Home</Link></p>
      )}

      <section className="rounded-xl bg-panel p-5">
        <h2 className="mb-4 text-lg font-bold">Last 7 days</h2>
        <div className="flex h-44 items-end gap-3">
          {last7.map((d) => (
            <div key={d.date} className="group flex flex-1 flex-col items-center gap-2">
              <span className="text-xs font-bold opacity-0 transition group-hover:opacity-100">{d.plays}</span>
              <div className="w-full rounded-t-md bg-brand/80 transition group-hover:bg-brand-light" style={{ height: `${Math.max(4, (d.plays / maxDay) * 120)}px` }} />
              <span className="text-xs text-muted">{d.day}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bars title="Plays by mood" rows={byMood} />
        <Bars title="Plays by language" rows={byLanguage} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl bg-panel p-5">
          <h2 className="mb-4 text-lg font-bold">Your top songs</h2>
          {topTracks.length === 0 ? <p className="text-sm text-muted">Nothing played yet.</p> : (
            <ol className="space-y-2">
              {topTracks.map((t, i) => (
                <li key={t._id}>
                  <button onClick={() => playTrack(t, topTracks, "Your top songs")} className="flex w-full items-center gap-3 rounded-md p-1 text-left transition hover:translate-x-1 hover:bg-white/10">
                    <span className="w-5 text-center font-bold text-brand">{i + 1}</span>
                    <img src={mediaUrl(t.cover)} alt="" className="h-10 w-10 rounded object-cover" />
                    <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{t.title}</span><span className="text-sm text-muted">{t.artist}</span></span>
                    <span className="text-sm text-muted">{t.myPlays}×</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className="rounded-xl bg-panel p-5">
          <h2 className="mb-4 text-lg font-bold">Your top artists</h2>
          {topArtists.length === 0 ? <p className="text-sm text-muted">Nothing played yet.</p> : (
            <ul className="space-y-2">
              {topArtists.map((a) => (
                <li key={a.name}>
                  <Link to={artistLink(a.name)} className="flex items-center gap-3 rounded-md p-1 transition hover:translate-x-1 hover:bg-white/10">
                    <img src={mediaUrl(a.cover)} alt="" className="h-10 w-10 rounded-full object-cover" />
                    <span className="flex-1 truncate font-semibold">{a.name}</span>
                    <span className="text-sm text-muted">{a.plays} plays</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-xl bg-panel p-5">
          <h2 className="mb-4 text-lg font-bold">Recently played</h2>
          {history.length === 0 ? <p className="text-sm text-muted">Nothing played yet.</p> : (
            <ul className="space-y-2">
              {history.map((t) => (
                <li key={t._id} className="flex items-center gap-3">
                  <img src={mediaUrl(t.cover)} alt="" className="h-10 w-10 rounded object-cover" />
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{t.title}</span><span className="text-sm text-muted">{t.artist}</span></span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
