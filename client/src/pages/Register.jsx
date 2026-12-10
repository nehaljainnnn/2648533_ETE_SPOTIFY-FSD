import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import AuthLayout from "./AuthLayout.jsx";
import { fieldClass } from "./Login.jsx";
import { CheckIcon } from "../components/Icons.jsx";

const checks = [
  { label: "At least 6 characters", test: (p) => p.length >= 6 },
  { label: "Contains a letter", test: (p) => /[A-Za-z]/.test(p) },
  { label: "Contains a number", test: (p) => /\d/.test(p) },
];

export default function Register() {
  const { register } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    setErrors({ ...errors, [k]: undefined, form: undefined });
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2 || form.name.trim().length > 40) e.name = "Name must be 2 to 40 characters";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = "Enter a valid email address";
    if (!checks.every((c) => c.test(form.password))) e.password = "Password does not meet the rules below";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match";
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const user = await register(form.name, form.email, form.password);
      showToast(`Welcome, ${user.name.split(" ")[0]}! Two starter SmartMixes are in your library.`);
      navigate(params.get("next") || "/library", { replace: true });
    } catch (err) {
      setErrors({ [err.field || "form"]: err.message });
    } finally {
      setBusy(false);
    }
  };

  const field = (id, label, type, extra = {}) => (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label>
      <input id={id} type={type} value={form[id]} onChange={set(id)} className={fieldClass(errors[id])} aria-invalid={Boolean(errors[id])} {...extra} />
      {errors[id] && <p className="mt-1 text-sm text-red-400">{errors[id]}</p>}
    </div>
  );

  return (
    <AuthLayout title="Sign up for SmartMix" subtitle="Free. Build SmartMixes, like songs and track your listening.">
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.form && <p className="rounded-md bg-red-500/15 p-3 text-sm text-red-300" role="alert">{errors.form}</p>}
        {field("name", "Your name", "text", { autoComplete: "name", placeholder: "e.g. Nehal" })}
        {field("email", "Email", "email", { autoComplete: "email", placeholder: "name@example.com" })}
        {field("password", "Password", "password", { autoComplete: "new-password", placeholder: "Create a password" })}
        <ul className="space-y-1 text-sm">
          {checks.map((c) => {
            const ok = c.test(form.password);
            return <li key={c.label} className={`flex items-center gap-2 ${ok ? "text-brand" : "text-muted"}`}><CheckIcon size={14} className={ok ? "" : "opacity-30"} />{c.label}</li>;
          })}
        </ul>
        {field("confirm", "Confirm password", "password", { autoComplete: "new-password", placeholder: "Type it again" })}
        <button disabled={busy} className="w-full rounded-full bg-brand py-3 font-bold text-black transition hover:scale-[1.02] hover:bg-brand-light disabled:opacity-60">
          {busy ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-6 text-center text-muted">Already have an account? <Link to="/login" className="font-bold text-white hover:text-brand hover:underline">Log in</Link></p>
    </AuthLayout>
  );
}
