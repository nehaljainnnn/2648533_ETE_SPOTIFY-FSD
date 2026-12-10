import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { HomeIcon, SearchIcon, LibraryIcon, NowPlayingIcon, UserIcon } from "./Icons.jsx";

// Bottom tab bar, only visible on phones
export default function MobileNav() {
  const { user } = useAuth();
  const items = [
    { to: "/", label: "Home", icon: HomeIcon, end: true },
    { to: "/search", label: "Search", icon: SearchIcon },
    { to: "/now-playing", label: "Playing", icon: NowPlayingIcon },
    { to: "/library", label: "Library", icon: LibraryIcon },
    { to: user ? "/profile" : "/login", label: user ? "Profile" : "Log in", icon: UserIcon },
  ];
  return (
    <nav className="grid grid-cols-5 border-t border-white/10 bg-black md:hidden" aria-label="Mobile navigation">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={label} to={to} end={end} className={({ isActive }) => `flex flex-col items-center gap-1 py-2 text-xs ${isActive ? "text-white" : "text-muted"}`}>
          <Icon size={22} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
