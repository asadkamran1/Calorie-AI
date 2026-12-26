import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, hasSameOrigin, readJsonBody } from "@/lib/api-auth";
import { mealInputSchema } from "@/lib/nutrition";
import type { FoodItemRow, MealRow } from "@/lib/supabase/database.types";

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  type: z.enum(["breakfast", "lunch", "dinner", "snack"]).optional(),
  from: z.iso.datetime({ offset: true }).optional(),
  to: z.iso.datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).max(10000).default(0),
});

export async function GET(request: Request) {
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const query = listQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) return NextResponse.json({ error: "Invalid meal filters." }, { status: 400 });

  let mealsQuery = auth.supabase.from("meals").select("*").order("eaten_at", { ascending: false }).range(query.data.offset, query.data.offset + query.data.limit - 1);
  if (query.data.type) mealsQuery = mealsQuery.eq("meal_type", query.data.type);
  if (query.data.from) mealsQuery = mealsQuery.gte("eaten_at", query.data.from);
  if (query.data.to) mealsQuery = mealsQuery.lte("eaten_at", query.data.to);
  if (query.data.q) mealsQuery = mealsQuery.ilike("title", `%${query.data.q.replace(/[%_,]/g, "")}%`);
  const { data: meals, error } = await mealsQuery;
  if (error) return NextResponse.json({ error: "Meals could not be loaded." }, { status: 500 });
  const ids = (meals ?? []).map((meal) => meal.id);
  let items: FoodItemRow[] = [];
  if (ids.length > 0) {
    const { data, error: itemError } = await auth.supabase.from("food_items").select("*").in("meal_id", ids).order("created_at");
    if (itemError) return NextResponse.json({ error: "Meal details could not be loaded." }, { status: 500 });
    items = data ?? [];
  }
  const byMeal = new Map<string, FoodItemRow[]>();
  for (const item of items) byMeal.set(item.meal_id, [...(byMeal.get(item.meal_id) ?? []), item]);
  const withSignedUrls = await Promise.all((meals ?? []).map(async (meal: MealRow) => {
    let image_url: string | null = null;
    if (meal.image_path) {
      const { data, error: signingError } = await auth.supabase.storage.from("meal-images").createSignedUrl(meal.image_path, 900);
      if (signingError || !data?.signedUrl) return null;
      image_url = data.signedUrl;
    }
    return { ...meal, image_url, items: byMeal.get(meal.id) ?? [] };
  }));
  if (withSignedUrls.some((meal) => meal === null)) return NextResponse.json({ error: "A private meal photo could not be opened." }, { status: 500 });
  return NextResponse.json({ meals: withSignedUrls }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const body = await readJsonBody(request);
  if ("response" in body) return body.response;
  const parsed = mealInputSchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: "Check the meal details and nutrition values, then try again." }, { status: 400 });
  const { items, ...meal } = parsed.data;
  const { data: id, error } = await auth.supabase.rpc("save_meal", { p_meal: meal, p_items: items });
  if (error || !id) return NextResponse.json({ error: "This meal could not be saved. Check the values and try again." }, { status: 500 });
  return NextResponse.json({ id }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
