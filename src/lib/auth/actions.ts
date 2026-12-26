"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const credentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(8).max(128),
});

export type AuthState = { error?: string; success?: string };

function getCredentials(formData: FormData) {
  return credentialsSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  });
}

export async function signInAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = getCredentials(formData);
  if (!parsed.success) return { error: "Enter a valid email address and a password of at least 8 characters." };
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return { error: "We couldn't sign you in with those details. Check your email and password." };
  } catch {
    return { error: "Authentication is not configured yet. Add the Supabase environment variables to continue." };
  }
  redirect("/app");
}

export async function signUpAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = getCredentials(formData);
  if (!parsed.success) return { error: "Enter a valid email address and a password of at least 8 characters." };
  const name = z.string().trim().max(80).safeParse(String(formData.get("name") ?? ""));
  if (!name.success) return { error: "Your name must be 80 characters or fewer." };
  let hasSession = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      ...parsed.data,
      options: { data: { display_name: name.data } },
    });
    if (error) return { error: "We couldn't create your account. Try again or use a different email." };
    hasSession = Boolean(data.session);
  } catch {
    return { error: "Authentication is not configured yet. Add the Supabase environment variables to continue." };
  }
  if (hasSession) redirect("/app");
  return { success: "Check your inbox for a verification link to finish creating your account." };
}

export async function forgotPasswordAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const email = z.email().max(254).safeParse(String(formData.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return { error: "Enter a valid email address." };
  try {
    const supabase = await createClient();
    const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback?next=/auth/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.data, { redirectTo });
    if (error) return { error: "We couldn't send a reset link right now. Try again shortly." };
    return { success: "If an account exists for that email, a password reset link is on its way." };
  } catch {
    return { error: "Authentication is not configured yet. Add the Supabase environment variables to continue." };
  }
}

export async function resetPasswordAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const password = z.string().min(8).max(128).safeParse(String(formData.get("password") ?? ""));
  if (!password.success) return { error: "Choose a password with at least 8 characters." };
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password: password.data });
    if (error) return { error: "This reset link may have expired. Request a new one and try again." };
  } catch {
    return { error: "Authentication is not configured yet. Add the Supabase environment variables to continue." };
  }
  redirect("/app");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
