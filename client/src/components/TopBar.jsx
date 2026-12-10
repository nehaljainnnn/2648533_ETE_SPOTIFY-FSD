import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { initials } from "../utils/format.js";
import { BackIcon, ForwardIcon, PlusIcon, Logo, UserIcon, ChartIcon, LibraryIcon, LogoutIcon } from "./Icons.jsx";

export default function TopBar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the account menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  const menuItem = "flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm hover:bg-white/10";

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-ink/80 px-4 py-3 backdrop-blur md:px-8">
      <div className="flex items-center gap-2">
        <Link to="/" className="md:hidden" aria-label="SmartMix home"><Logo size={30} /></Link>
        <button onClick={() => navigate(-1)} className="hidden h-8 w-8 place-items-center rounded-full bg-black/70 transition hover:scale-110 md:grid" aria-label="Go back"><BackIcon /></button>
        <button onClick={() => navigate(1)} className="hidden h-8 w-8 place-items-center rounded-full bg-black/70 transition hover:scale-110 md:grid" aria-label="Go forward"><ForwardIcon /></button>
      </div>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <Link to="/smartmix/new" className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition hover:scale-105 sm:flex">
              <PlusIcon size={16} /> Create SmartMix
            </Link>
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="grid h-9 w-9 place-items-center rounded-full bg-linear-to-br from-brand to-emerald-800 text-sm font-extrabold text-black ring-4 ring-black/60 transition hover:scale-110"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Account menu"
              >
                {initials(user.name)}
              </button>
              {menuOpen && (
                <div role="menu" className="fade-up absolute right-0 mt-2 w-56 rounded-md bg-[#282828] p-1 shadow-2xl" onClick={() => setMenuOpen(false)}>
                  <p className="truncate px-3 pt-2 pb-1 font-bold">{user.name}</p>
                  <p className="truncate px-3 pb-2 text-xs text-muted">{user.email}</p>
                  <Link role="menuitem" to="/profile" className={menuItem}><UserIcon size={16} /> Profile</Link>
                  <Link role="menuitem" to="/library" className={menuItem}><LibraryIcon size={16} /> Your Library</Link>
                  <Link role="menuitem" to="/stats" className={menuItem}><ChartIcon size={16} /> Listening Stats</Link>
                  <button role="menuitem" onClick={() => { logout(); navigate("/"); }} className={`${menuItem} border-t border-white/10`}>
                    <LogoutIcon size={16} /> Log out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/register" className="text-sm font-bold text-muted transition hover:scale-105 hover:text-white">Sign up</Link>
            <Link to="/login" className="rounded-full bg-white px-6 py-2.5 text-sm font-bold text-black transition hover:scale-105">Log in</Link>
          </>
        )}
      </div>
    </header>
  );
}
