import { Link } from "react-router-dom";
import { Logo } from "../components/Icons.jsx";

// Simple full page frame for the login and sign up screens
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="min-h-full overflow-y-auto bg-linear-to-b from-[#1e3a2a] via-ink to-black px-4 py-10">
      <div className="mx-auto max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2"><Logo size={40} /><span className="text-2xl font-extrabold">SmartMix</span></Link>
        <div className="fade-up rounded-2xl bg-black/70 p-8 shadow-2xl ring-1 ring-white/10">
          <h1 className="text-center text-3xl font-extrabold">{title}</h1>
          {subtitle && <p className="mt-2 mb-6 text-center text-muted">{subtitle}</p>}
          {children}
        </div>
      </div>
    </main>
  );
}
