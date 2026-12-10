import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import AuthLayout from "./AuthLayout.jsx";
import { EyeIcon, EyeOffIcon } from "../components/Icons.jsx";

export const fieldClass = (bad) =>
  `w-full rounded-md border bg-elevated px-4 py-3 text-white placeholder:text-muted transition focus:outline-hidden ${bad ? "border-red-500" : "border-white/15 hover:border-white/40 focus:border-brand"}`;

export default function Login() {
  const { login } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") || "/";
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    setErrors({ ...errors, [k]: undefined, form: undefined });
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Enter a valid email address";
    if (!form.password) found.password = "Enter your password";
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      showToast(`Welcome back, ${user.name.split(" ")[0]}!`);
      navigate(next, { replace: true });
    } catch (err) {
      setErrors({ [err.field || "form"]: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Log in to SmartMix" subtitle={params.get("next") ? "Log in to continue to that page." : "Your SmartMixes, likes and stats are waiting."}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.form && <p className="rounded-md bg-red-500/15 p-3 text-sm text-red-300" role="alert">{errors.form}</p>}
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-bold">Email</label>
          <input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} placeholder="name@example.com" className={fieldClass(errors.email)} aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-bold">Password</label>
          <div className="relative">
            <input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={form.password} onChange={set("password")} placeholder="Password" className={fieldClass(errors.password)} aria-invalid={Boolean(errors.password)} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-white" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password}</p>}
        </div>
        <button disabled={busy} className="w-full rounded-full bg-brand py-3 font-bold text-black transition hover:scale-[1.02] hover:bg-brand-light disabled:opacity-60">
          {busy ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-center text-muted">
        No account yet? <Link to={`/register${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-white hover:text-brand hover:underline">Sign up free</Link>
      </p>
      <p className="mt-2 text-center"><Link to="/" className="text-sm text-muted hover:text-white hover:underline">Continue as guest</Link></p>
    </AuthLayout>
  );
}
