import { Link } from "react-router-dom";

export default function Footer() {
  const link = "hover:text-white hover:underline";
  return (
    <footer className="mt-10 border-t border-white/10 px-4 py-8 text-sm text-muted md:px-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="mb-2 font-bold text-white">SmartMix</h2>
          <p>Playlists that build themselves from your own rules, with a reason for every song.</p>
        </div>
        <nav aria-label="Explore">
          <h2 className="mb-2 font-bold text-white">Explore</h2>
          <ul className="space-y-1">
            <li><Link to="/search" className={link}>Search</Link></li>
            <li><Link to="/browse/mood/Romantic" className={link}>Romantic songs</Link></li>
            <li><Link to="/browse/mood/Party" className={link}>Party songs</Link></li>
            <li><Link to="/videos" className={link}>Music videos</Link></li>
          </ul>
        </nav>
        <nav aria-label="Your account">
          <h2 className="mb-2 font-bold text-white">Your account</h2>
          <ul className="space-y-1">
            <li><Link to="/library" className={link}>Your Library</Link></li>
            <li><Link to="/smartmix/new" className={link}>Create a SmartMix</Link></li>
            <li><Link to="/stats" className={link}>Listening Stats</Link></li>
            <li><Link to="/profile" className={link}>Profile</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-2 font-bold text-white">About</h2>
          <p>Full Stack Development ETE project 2648533. Inspired by Spotify, not connected to Spotify.</p>
          <p className="mt-2">Song previews, artwork and video previews are provided by Apple through the iTunes Search API.</p>
        </div>
      </div>
      <p className="mt-6">© {new Date().getFullYear()} SmartMix student prototype</p>
    </footer>
  );
}
