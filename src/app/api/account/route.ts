import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, hasSameOrigin, readJsonBody } from "@/lib/api-auth";
import { goalsSchema, profileSchema } from "@/lib/nutrition";

const settingsSchema = z.object({ profile: profileSchema, goals: goalsSchema });

export async function GET() {
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const [profile, goals, preferences] = await Promise.all([
    auth.supabase.from("profiles").select("display_name").eq("id", auth.user.id).maybeSingle(),
    auth.supabase.from("nutrition_goals").select("calories,protein_g,carbs_g,fat_g").eq("user_id", auth.user.id).maybeSingle(),
    auth.supabase.from("user_preferences").select("timezone,units").eq("user_id", auth.user.id).maybeSingle(),
  ]);
  if (profile.error || goals.error || preferences.error) return NextResponse.json({ error: "Settings could not be loaded." }, { status: 500 });
  return NextResponse.json({
    email: auth.user.email ?? "",
    profile: { display_name: profile.data?.display_name ?? "", units: preferences.data?.units ?? "metric", timezone: preferences.data?.timezone ?? "UTC" },
    goals: goals.data ?? { calories: 2000, protein_g: 100, carbs_g: 250, fat_g: 70 },
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const body = await readJsonBody(request);
  if ("response" in body) return body.response;
  const parsed = settingsSchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: "Check your profile and nutrition goal values." }, { status: 400 });
  try {
    new Intl.DateTimeFormat("en", { timeZone: parsed.data.profile.timezone });
  } catch {
    return NextResponse.json({ error: "Choose a valid time zone." }, { status: 400 });
  }
  const [profile, goals, preferences] = await Promise.all([
    auth.supabase.from("profiles").update({ display_name: parsed.data.profile.display_name }).eq("id", auth.user.id).select("id").maybeSingle(),
    auth.supabase.from("nutrition_goals").upsert({ user_id: auth.user.id, ...parsed.data.goals }),
    auth.supabase.from("user_preferences").upsert({ user_id: auth.user.id, units: parsed.data.profile.units, timezone: parsed.data.profile.timezone }),
  ]);
  if (profile.error || !profile.data || goals.error || preferences.error) return NextResponse.json({ error: "Settings could not be saved. Check your values and try again." }, { status: 500 });
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const bodySchema = z.object({ confirmEmail: z.email().max(254) });
  const body = await readJsonBody(request, 2048);
  if ("response" in body) return body.response;
  const parsed = bodySchema.safeParse(body.data);
  if (!parsed.success || parsed.data.confirmEmail.toLowerCase() !== (auth.user.email ?? "").toLowerCase()) {
    return NextResponse.json({ error: "Enter the email address on your account to confirm deletion." }, { status: 400 });
  }
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!serviceKey || !url) return NextResponse.json({ error: "Account deletion is not configured. Contact support for assistance." }, { status: 503 });
  const { createClient } = await import("@supabase/supabase-js");
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  while (true) {
    const { data: files, error: listError } = await admin.storage.from("meal-images").list(auth.user.id, { limit: 100, offset: 0 });
    if (listError) return NextResponse.json({ error: "Private meal photos could not be removed, so the account was left unchanged." }, { status: 500 });
    if (!files.length) break;
    const paths = files.map((file) => `${auth.user.id}/${file.name}`);
    const { error: removeError } = await admin.storage.from("meal-images").remove(paths);
    if (removeError) return NextResponse.json({ error: "Private meal photos could not be removed, so the account was left unchanged." }, { status: 500 });
    if (files.length < 100) break;
  }
  const { error } = await admin.auth.admin.deleteUser(auth.user.id);
  if (error) return NextResponse.json({ error: "Account deletion could not be completed. Contact support." }, { status: 500 });
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}
