import "server-only";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function getApiUser() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return { response: NextResponse.json({ error: "Sign in to continue." }, { status: 401 }) };
    if (!data.user.email_confirmed_at) return { response: NextResponse.json({ error: "Verify your email address before using this feature." }, { status: 403 }) };
    return { supabase, user: data.user };
  } catch {
    return { response: NextResponse.json({ error: "This feature is temporarily unavailable because the server is not configured." }, { status: 503 }) };
  }
}

export function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function invalidJson() {
  return NextResponse.json({ error: "The request body must be valid JSON." }, { status: 400 });
}

export async function readJsonBody(request: Request, maxBytes = 128_000): Promise<{ data: unknown } | { response: NextResponse }> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maxBytes) return { response: NextResponse.json({ error: "The request is too large." }, { status: 413 }) };
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return { response: invalidJson() };
  }
  if (new TextEncoder().encode(raw).byteLength > maxBytes) return { response: NextResponse.json({ error: "The request is too large." }, { status: 413 }) };
  try {
    return { data: JSON.parse(raw) };
  } catch {
    return { response: invalidJson() };
  }
}
