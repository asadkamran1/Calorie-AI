"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import type { AuthState } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/browser";

type AuthAction = (state: AuthState, formData: FormData) => Promise<AuthState>;

export function AuthForm({ mode, action, callbackError = false }: { mode: "sign-in" | "sign-up" | "forgot" | "reset"; action: AuthAction; callbackError?: boolean }) {
  const [state, formAction, pending] = useActionState(action, {});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const hasPassword = mode === "sign-in" || mode === "sign-up" || mode === "reset";
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true";
  const title = { "sign-in": "Welcome back", "sign-up": "Create your account", forgot: "Reset your password", reset: "Choose a new password" }[mode];

  async function signInWithGoogle() {
    setGoogleError("");
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
      if (error) setGoogleError("Google sign-in isn't available right now. Try email instead.");
    } catch {
      setGoogleError("Google sign-in needs Supabase configuration. Try email instead.");
    }
  }

  return <div className="w-full max-w-[430px]">
    <h1 className="text-3xl font-semibold tracking-[-.04em]">{title}</h1>
    <p className="mt-2 text-sm leading-6 text-[#64716a]">{mode === "sign-up" ? "Save meals and see your personal nutrition trends." : mode === "forgot" ? "We’ll email you a secure link if there’s an account for that address." : mode === "reset" ? "Use at least 8 characters for your new password." : "Sign in to your private food journal."}</p>
    {mode === "sign-in" && callbackError && <p role="alert" className="mt-4 rounded-xl bg-[#fff4ed] p-3 text-sm text-[#9b3c18]">That sign-in link could not be verified. Please try again.</p>}
    {mode === "sign-in" && googleEnabled && <><button type="button" onClick={signInWithGoogle} className="button-secondary mt-6 w-full">Continue with Google</button>{googleError && <p role="alert" className="mt-2 text-sm text-[#b42318]">{googleError}</p>}<div className="my-5 flex items-center gap-3 text-xs text-[#8a9690]"><span className="h-px flex-1 bg-[#e3e9e4]" />or with email<span className="h-px flex-1 bg-[#e3e9e4]" /></div></>}
    <form action={formAction} className="grid gap-4">
      {mode === "sign-up" && <label className="grid gap-2 text-sm font-semibold">Name <input name="name" autoComplete="name" maxLength={80} className="field font-normal" placeholder="How should we address you?" /></label>}
      {mode !== "reset" && <label className="grid gap-2 text-sm font-semibold">Email address <input name="email" type="email" autoComplete="email" required maxLength={254} className="field font-normal" placeholder="you@example.com" /></label>}
      {hasPassword && <label className="grid gap-2 text-sm font-semibold">{mode === "reset" ? "New password" : "Password"}<span className="relative"><input name="password" type={passwordVisible ? "text" : "password"} autoComplete={mode === "sign-in" ? "current-password" : "new-password"} required minLength={8} maxLength={128} className="field pr-12 font-normal" placeholder="At least 8 characters" /><button type="button" aria-label={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible(!passwordVisible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64716a]">{passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>}
      {state.error && <p role="alert" className="rounded-xl bg-[#fff2f1] p-3 text-sm text-[#a4231a]">{state.error}</p>}
      {state.success && <p role="status" className="rounded-xl bg-[#eaf4ef] p-3 text-sm text-[#145a43]">{state.success}</p>}
      <button type="submit" disabled={pending} className="button-primary mt-1 w-full">{pending && <LoaderCircle size={17} className="animate-spin" />}{pending ? "Please wait…" : mode === "sign-in" ? "Sign in" : mode === "sign-up" ? "Create account" : mode === "forgot" ? "Send reset link" : "Update password"}</button>
    </form>
    <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm text-[#64716a]">
      {mode === "sign-in" && <><Link href="/auth/forgot-password" className="font-semibold text-[#145a43] no-underline">Forgot password?</Link><span>New here? <Link href="/auth/sign-up" className="font-semibold text-[#145a43] no-underline">Create account</Link></span></>}
      {mode === "sign-up" && <span>Already have an account? <Link href="/auth/sign-in" className="font-semibold text-[#145a43] no-underline">Sign in</Link></span>}
      {(mode === "forgot" || mode === "reset") && <Link href="/auth/sign-in" className="font-semibold text-[#145a43] no-underline">Back to sign in</Link>}
    </div>
    <p className="mt-7 text-xs leading-5 text-[#78837d]">By continuing, you agree to our <Link href="/terms" className="underline underline-offset-2">Terms</Link> and <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.</p>
  </div>;
}
