import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, hasSameOrigin, readJsonBody } from "@/lib/api-auth";

export const runtime = "nodejs";

const imageSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  data: z.string().min(100).max(8_000_000),
});
const pathSchema = z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i);

function isSupportedImage(bytes: Buffer, mimeType: string) {
  if (mimeType === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mimeType === "image/png") return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const body = await readJsonBody(request, 8_500_000);
  if ("response" in body) return body.response;
  const parsed = imageSchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: "Choose a supported image under 6 MB." }, { status: 400 });
  const bytes = Buffer.from(parsed.data.data, "base64");
  if (bytes.length > 6 * 1024 * 1024 || !isSupportedImage(bytes, parsed.data.mimeType)) return NextResponse.json({ error: "The image format or size is not supported." }, { status: 400 });

  const extension = parsed.data.mimeType === "image/jpeg" ? "jpg" : parsed.data.mimeType === "image/png" ? "png" : "webp";
  const path = `${auth.user.id}/${crypto.randomUUID()}.${extension}`;
  const storage = auth.supabase.storage.from("meal-images");
  const { error: uploadError } = await storage.upload(path, bytes, { contentType: parsed.data.mimeType, upsert: false, cacheControl: "300" });
  if (uploadError) return NextResponse.json({ error: "The private meal photo could not be saved." }, { status: 500 });
  const { data, error } = await storage.createSignedUrl(path, 900);
  if (error || !data?.signedUrl) {
    await storage.remove([path]);
    return NextResponse.json({ error: "A private photo link could not be created." }, { status: 500 });
  }
  return NextResponse.json({ path, signedUrl: data.signedUrl }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const body = await readJsonBody(request, 2048);
  if ("response" in body) return body.response;
  const parsed = z.object({ path: pathSchema }).safeParse(body.data);
  if (!parsed.success || !parsed.data.path.startsWith(`${auth.user.id}/`)) return NextResponse.json({ error: "Private image not found." }, { status: 404 });
  const { error } = await auth.supabase.storage.from("meal-images").remove([parsed.data.path]);
  if (error) return NextResponse.json({ error: "Private image could not be removed." }, { status: 500 });
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}
