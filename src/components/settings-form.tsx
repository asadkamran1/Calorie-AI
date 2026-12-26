"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, Download, LoaderCircle, Save, Trash2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";

type Settings = {
  email: string;
  profile: { display_name: string; units: "metric" | "imperial"; timezone: string };
  goals: { calories: number; protein_g: number; carbs_g: number; fat_g: number };
};

const emptySettings: Settings = {
  email: "",
  profile: { display_name: "", units: "metric", timezone: "UTC" },
  goals: { calories: 2000, protein_g: 100, carbs_g: 250, fat_g: 70 },
};

export function SettingsForm({ signedIn, name, email }: { signedIn: boolean; name?: string; email?: string }) {
  const router = useRouter();
  const [settings, setSettings] = useState(emptySettings);
  const [loading, setLoading] = useState(signedIn);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    fetch("/api/account", { cache: "no-store" }).then(async (response) => {
      const result = await response.json() as Settings & { error?: string };
      if (!response.ok) throw new Error(result.error || "Settings could not be loaded.");
      if (active) setSettings(result);
    }).catch((caught: unknown) => {
      if (active) setError(caught instanceof Error ? caught.message : "Settings could not be loaded.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [signedIn]);

  function updateProfile<K extends keyof Settings["profile"]>(key: K, value: Settings["profile"][K]) {
    setSettings((current) => ({ ...current, profile: { ...current.profile, [key]: value } }));
  }
  function updateGoal<K extends keyof Settings["goals"]>(key: K, value: number) {
    setSettings((current) => ({ ...current, goals: { ...current.goals, [key]: value } }));
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/account", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile: settings.profile, goals: settings.goals }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Settings could not be saved.");
      setMessage("Your settings have been saved.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Settings could not be saved.");
    } finally { setSaving(false); }
  }

  async function deleteAccount() {
    if (!settings.email || confirmEmail.trim().toLowerCase() !== settings.email.toLowerCase()) {
      setError("Enter the email address on your account to confirm deletion.");
      return;
    }
    if (!window.confirm("Permanently delete your account, meals, goals, and profile? This cannot be undone.")) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirmEmail }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Account deletion could not be completed.");
      router.replace("/");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Account deletion could not be completed.");
    } finally { setDeleting(false); }
  }

  return <AppShell signedIn={signedIn} name={name} email={email}>
    <div><p className="eyebrow">Your preferences</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Settings</h1><p className="mt-2 text-sm text-[#64716a]">Make this journal work for you.</p></div>
    {!signedIn ? <div className="panel mt-7 p-7 text-center"><p className="font-bold">Sign in to manage your settings.</p><p className="mt-2 text-sm text-[#64716a]">Your profile, goals, and export tools are private to your account.</p><Link className="button-primary mt-5 !min-h-10 !px-4 !text-sm" href="/auth/sign-in">Sign in</Link></div> : loading ? <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#64716a]"><LoaderCircle size={18} className="animate-spin" />Loading your settings…</div> : <>
      {error && <p role="alert" className="mt-5 rounded-xl border border-[#f1d8d5] bg-[#fff4f2] p-4 text-sm text-[#9b2c23]">{error}</p>}
      {message && <p role="status" className="mt-5 rounded-xl border border-[#d6e8dc] bg-[#f2f8f3] p-4 text-sm text-[#145a43]">{message}</p>}
      <form onSubmit={saveSettings} className="mt-6 grid gap-5">
        <section className="panel p-5 sm:p-6"><h2 className="text-lg font-bold">Profile</h2><p className="mt-1 text-sm text-[#78837d]">Your account identity and display preferences.</p><div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Display name<input className="field text-sm font-normal" value={settings.profile.display_name} onChange={(event) => updateProfile("display_name", event.target.value)} maxLength={80} placeholder="Your name" /></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Account email<input className="field bg-[#f7f8f5] text-sm font-normal" value={settings.email} readOnly aria-readonly="true" /></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Units<select className="field text-sm font-normal" value={settings.profile.units} onChange={(event) => updateProfile("units", event.target.value as "metric" | "imperial")}><option value="metric">Metric (g, kg)</option><option value="imperial">Imperial (oz, lb)</option></select></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Time zone<input className="field text-sm font-normal" value={settings.profile.timezone} onChange={(event) => updateProfile("timezone", event.target.value)} maxLength={80} placeholder="e.g. America/New_York" /><span className="font-normal text-[#78837d]">Use an IANA name such as Europe/London.</span></label>
        </div></section>
        <section className="panel p-5 sm:p-6"><h2 className="text-lg font-bold">Daily nutrition goals</h2><p className="mt-1 text-sm text-[#78837d]">Use goals that make sense for you. These are not medical recommendations.</p><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {([["calories", "Calories", "kcal", 500, 10000], ["protein_g", "Protein", "g", 0, 1000], ["carbs_g", "Carbohydrates", "g", 0, 1500], ["fat_g", "Fat", "g", 0, 1000]] as const).map(([key, label, unit, min, max]) => <label key={key} className="grid gap-1.5 text-xs font-semibold text-[#56625b]">{label} goal ({unit})<input className="field text-sm font-normal tabular-nums" type="number" min={min} max={max} step="1" value={settings.goals[key]} onChange={(event) => updateGoal(key, Number(event.target.value))} /></label>)}
        </div></section>
        <div className="flex justify-end"><button type="submit" disabled={saving || loading} className="button-primary">{saving ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}Save settings</button></div>
      </form>
      <section className="panel mt-5 p-5 sm:p-6"><h2 className="text-lg font-bold">Your data</h2><p className="mt-1 text-sm leading-6 text-[#78837d]">Download a copy of your profile, saved meals, food items, and goals in JSON format.</p><a href="/api/account/export" className="button-secondary mt-4 !min-h-10 !px-3 !text-sm"><Download size={16} /> Export my data</a></section>
      <section className="mt-5 rounded-2xl border border-[#f0d7d4] bg-white p-5 sm:p-6"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff2f1] text-[#b42318]"><AlertTriangle size={18} /></span><div><h2 className="font-bold text-[#8f281f]">Delete account</h2><p className="mt-1 text-sm leading-6 text-[#64716a]">Permanently removes your account, profile, saved meals, and goals. This cannot be undone.</p></div></div><label className="mt-5 grid max-w-[420px] gap-1.5 text-xs font-semibold text-[#56625b]">Type your account email to confirm<input className="field text-sm font-normal" type="email" autoComplete="email" value={confirmEmail} onChange={(event) => setConfirmEmail(event.target.value)} placeholder={settings.email} /></label><button type="button" disabled={deleting || !confirmEmail} onClick={deleteAccount} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#e7c2be] bg-white px-4 text-sm font-bold text-[#a4231a] hover:bg-[#fff7f6] disabled:cursor-not-allowed disabled:opacity-50">{deleting ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}Delete my account</button></section>
    </>}
  </AppShell>;
}
