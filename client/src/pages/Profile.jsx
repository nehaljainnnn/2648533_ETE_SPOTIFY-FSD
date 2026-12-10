import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { initials } from "../utils/format.js";
import MultiSelect from "../components/MultiSelect.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { fieldClass } from "./Login.jsx";
import { LogoutIcon } from "../components/Icons.jsx";

export default function Profile() {
  const { user, updateProfile, logout, removeAccount } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [languages, setLanguages] = useState([]);
  const [profile, setProfile] = useState({ name: user.name, favouriteLanguages: user.favouriteLanguages || [] });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [errors, setErrors] = useState({});
  const [stats, setStats] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    api.getMeta().then((m) => setLanguages(m.languages)).catch(() => {});
    api.getStats().then(setStats).catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) return setErrors({ name: "Name must be 2 to 40 characters" });
    setBusy("profile");
    try {
      await updateProfile(profile);
      setErrors({});
      showToast("Profile saved");
    } catch (err) {
      setErrors({ [err.field || "name"]: err.message });
    } finally {
      setBusy("");
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const found = {};
    if (!pw.currentPassword) found.currentPassword = "Enter your current password";
    if (pw.newPassword.length < 6 || !/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) found.newPassword = "At least 6 characters with a letter and a number";
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy("password");
    try {
      await api.changePassword(pw);
      setPw({ currentPassword: "", newPassword: "" });
      showToast("Password changed");
    } catch (err) {
      setErrors({ [err.field || "currentPassword"]: err.message });
    } finally {
      setBusy("");
    }
  };

  const deleteAccount = async () => {
    setBusy("delete");
    try {
      await removeAccount();
      showToast("Your account and all its data were deleted", "info");
      navigate("/");
    } catch (err) {
      showToast(err.message, "error");
      setBusy("");
    }
  };

  return (
    <div className="space-y-8">
      <header className="-mx-4 flex flex-col items-start gap-6 bg-linear-to-b from-emerald-800 to-transparent px-4 pt-10 pb-6 sm:flex-row sm:items-end md:-mx-8 md:px-8">
        <div className="grid h-44 w-44 shrink-0 place-items-center rounded-full bg-linear-to-br from-brand to-emerald-900 text-6xl font-extrabold text-black shadow-2xl">{initials(user.name)}</div>
        <div>
          <p className="text-sm font-bold">Profile</p>
          <h1 className="text-5xl font-extrabold md:text-7xl">{user.name}</h1>
          <p className="mt-2 text-white/80">{user.email} · member since {new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
          {stats && <p className="mt-1 text-white/80">{stats.totals.playlists} SmartMixes · {stats.totals.liked} liked songs · {stats.totals.plays} plays · <Link to="/stats" className="font-bold underline">See stats</Link></p>}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} noValidate className="space-y-4 rounded-xl bg-panel p-6">
          <h2 className="text-xl font-bold">Edit profile</h2>
          <div>
            <label htmlFor="pname" className="mb-1 block text-sm font-bold">Name</label>
            <input id="pname" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={fieldClass(errors.name)} maxLength={40} />
            {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
          </div>
          <MultiSelect label="Favourite languages" options={languages} selected={profile.favouriteLanguages} onChange={(v) => setProfile({ ...profile, favouriteLanguages: v.slice(0, 6) })} />
          <button disabled={busy === "profile"} className="rounded-full bg-brand px-6 py-2.5 font-bold text-black transition hover:scale-105 disabled:opacity-50">{busy === "profile" ? "Saving..." : "Save profile"}</button>
        </form>

        <form onSubmit={savePassword} noValidate className="space-y-4 rounded-xl bg-panel p-6">
          <h2 className="text-xl font-bold">Change password</h2>
          <div>
            <label htmlFor="cur" className="mb-1 block text-sm font-bold">Current password</label>
            <input id="cur" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className={fieldClass(errors.currentPassword)} />
            {errors.currentPassword && <p className="mt-1 text-sm text-red-400">{errors.currentPassword}</p>}
          </div>
          <div>
            <label htmlFor="new" className="mb-1 block text-sm font-bold">New password</label>
            <input id="new" type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className={fieldClass(errors.newPassword)} />
            {errors.newPassword && <p className="mt-1 text-sm text-red-400">{errors.newPassword}</p>}
          </div>
          <button disabled={busy === "password"} className="rounded-full bg-white px-6 py-2.5 font-bold text-black transition hover:scale-105 disabled:opacity-50">{busy === "password" ? "Changing..." : "Change password"}</button>
        </form>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-500/30 bg-red-500/5 p-6">
        <div>
          <h2 className="text-xl font-bold">Account</h2>
          <p className="text-sm text-muted">Log out on this device, or delete your account with all SmartMixes, likes and history.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { logout(); navigate("/"); }} className="flex items-center gap-2 rounded-full border border-white/30 px-5 py-2 font-bold transition hover:scale-105 hover:border-white"><LogoutIcon size={16} /> Log out</button>
          <button onClick={() => setConfirm(true)} className="rounded-full bg-red-500 px-5 py-2 font-bold text-white transition hover:scale-105 hover:bg-red-400">Delete account</button>
        </div>
      </section>

      <ConfirmModal open={confirm} title="Delete your account?" message="This removes your account, every SmartMix, all likes and your listening history. It cannot be undone."
        confirmText="Delete account" onConfirm={deleteAccount} onCancel={() => setConfirm(false)} busy={busy === "delete"} />
    </div>
  );
}
