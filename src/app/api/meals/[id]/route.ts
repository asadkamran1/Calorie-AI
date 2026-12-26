import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, hasSameOrigin, readJsonBody } from "@/lib/api-auth";
import { mealInputSchema } from "@/lib/nutrition";

const idSchema = z.uuid();

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const id = idSchema.safeParse((await context.params).id);
  if (!id.success) return NextResponse.json({ error: "Meal not found." }, { status: 404 });
  const body = await readJsonBody(request);
  if ("response" in body) return body.response;
  const parsed = mealInputSchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: "Check the meal details and nutrition values, then try again." }, { status: 400 });
  const { items, ...meal } = parsed.data;
  const { error } = await auth.supabase.rpc("save_meal", { p_meal: meal, p_items: items, p_meal_id: id.data });
  if (error) {
    const notFound = error.message.includes("Meal not found");
    return NextResponse.json({ error: notFound ? "Meal not found." : "Meal could not be updated. Check the values and try again." }, { status: notFound ? 404 : 500 });
  }
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const id = idSchema.safeParse((await context.params).id);
  if (!id.success) return NextResponse.json({ error: "Meal not found." }, { status: 404 });
  const { data: meal, error: readError } = await auth.supabase.from("meals").select("image_path").eq("id", id.data).maybeSingle();
  if (readError) return NextResponse.json({ error: "Meal could not be loaded for deletion." }, { status: 500 });
  if (!meal) return NextResponse.json({ error: "Meal not found." }, { status: 404 });
  if (meal.image_path) {
    const { error: imageError } = await auth.supabase.storage.from("meal-images").remove([meal.image_path]);
    if (imageError) return NextResponse.json({ error: "The private meal photo could not be removed, so the meal was left unchanged." }, { status: 500 });
  }
  const { error, count } = await auth.supabase.from("meals").delete({ count: "exact" }).eq("id", id.data);
  if (error) return NextResponse.json({ error: "Meal could not be deleted." }, { status: 500 });
  if (!count) return NextResponse.json({ error: "Meal not found." }, { status: 404 });
  return NextResponse.json({ success: true });
}
