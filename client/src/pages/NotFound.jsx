import { Link } from "react-router-dom";
import { Logo } from "../components/Icons.jsx";

export default function NotFound() {
  return (
    <div className="mt-16 flex flex-col items-center text-center">
      <Logo size={64} />
      <h1 className="mt-6 text-4xl font-extrabold">Page not found</h1>
      <p className="mt-2 text-muted">We could not find the page you were looking for.</p>
      <Link to="/" className="mt-6 rounded-full bg-white px-6 py-3 font-bold text-black hover:scale-105">Go to Home</Link>
    </div>
  );
}
