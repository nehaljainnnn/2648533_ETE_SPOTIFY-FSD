import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { api } from "../api/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import CoverArt from "./CoverArt.jsx";
import { HomeIcon, SearchIcon, VideoIcon, LibraryIcon, PlusIcon, HeartIcon, ChartIcon, NowPlayingIcon, Logo } from "./Icons.jsx";

const navClass = ({ isActive }) =>
  `flex items-center gap-4 rounded-md px-3 py-2 font-bold transition hover:translate-x-1 ${isActive ? "text-white" : "text-muted hover:text-white"}`;
const itemClass = ({ isActive }) => `flex items-center gap-3 rounded-md p-2 transition hover:bg-card ${isActive ? "bg-card" : ""}`;

export default function Sidebar() {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const { pathname } = useLocation();

  // Reload the list whenever the page changes, so new or deleted SmartMixes show up
  useEffect(() => {
    if (!user) return setPlaylists([]);
    api.getPlaylists().then(setPlaylists).catch(() => setPlaylists([]));
  }, [pathname, user]);

  return (
    <aside className="hidden w-72 shrink-0 flex-col gap-2 md:flex" aria-label="Main navigation">
      <nav className="rounded-lg bg-panel px-3 py-4">
        <Link to="/" className="mb-4 flex items-center gap-2 px-3" aria-label="SmartMix home">
          <Logo />
          <span className="text-xl font-extrabold tracking-tight">SmartMix</span>
        </Link>
        <ul className="space-y-1">
          <li><NavLink to="/" end className={navClass}><HomeIcon size={24} />Home</NavLink></li>
          <li><NavLink to="/search" className={navClass}><SearchIcon size={24} />Search</NavLink></li>
          <li><NavLink to="/now-playing" className={navClass}><NowPlayingIcon size={24} />Now Playing</NavLink></li>
          <li><NavLink to="/videos" className={navClass}><VideoIcon size={24} />Music Videos</NavLink></li>
          <li><NavLink to="/stats" className={navClass}><ChartIcon size={24} />Listening Stats</NavLink></li>
        </ul>
      </nav>

      <section className="flex min-h-0 flex-1 flex-col rounded-lg bg-panel" aria-label="Your library">
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <NavLink to="/library" className={navClass}><LibraryIcon size={24} />Your Library</NavLink>
          <Link to="/smartmix/new" className="rounded-full p-2 text-muted transition hover:scale-110 hover:bg-card hover:text-white" aria-label="Create a new SmartMix" title="Create a new SmartMix">
            <PlusIcon />
          </Link>
        </div>

        {!user ? (
          <div className="m-3 rounded-lg bg-card p-4">
            <p className="font-bold">Create your first SmartMix</p>
            <p className="mt-1 mb-4 text-sm text-muted">Log in to save SmartMixes, like songs and see your stats.</p>
            <Link to="/login" className="inline-block rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition hover:scale-105">Log in</Link>
          </div>
        ) : (
          <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
            <li>
              <NavLink to="/liked" className={itemClass}>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded bg-linear-to-br from-indigo-700 to-emerald-300">
                  <HeartIcon filled size={20} />
                </span>
                <span>
                  <span className="block font-semibold">Liked Songs</span>
                  <span className="text-sm text-muted">Playlist</span>
                </span>
              </NavLink>
            </li>
            {playlists.map((p) => (
              <li key={p._id}>
                <NavLink to={`/playlist/${p._id}`} className={itemClass}>
                  <CoverArt covers={p.covers} coverStyle={p.coverStyle} name="" className="h-12 w-12 shrink-0" rounded="rounded" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{p.name}</span>
                    <span className="text-sm text-muted">SmartMix · {p.trackCount} songs</span>
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
