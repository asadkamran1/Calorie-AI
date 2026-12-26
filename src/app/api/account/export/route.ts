import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import type { FoodItemRow, MealRow } from "@/lib/supabase/database.types";

export async function GET() {
  const auth = await getApiUser();
  if ("response" in auth) return auth.response;
  const [profile, goals, preferences] = await Promise.all([
    auth.supabase.from("profiles").select("display_name,created_at").eq("id", auth.user.id).maybeSingle(),
    auth.supabase.from("nutrition_goals").select("calories,protein_g,carbs_g,fat_g,updated_at").eq("user_id", auth.user.id).maybeSingle(),
    auth.supabase.from("user_preferences").select("timezone,units,updated_at").eq("user_id", auth.user.id).maybeSingle(),
  ]);
  if (profile.error || goals.error || preferences.error) return NextResponse.json({ error: "Your export could not be prepared." }, { status: 500 });

  const meals: MealRow[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await auth.supabase.from("meals").select("*").order("eaten_at", { ascending: false }).range(offset, offset + 499);
    if (error) return NextResponse.json({ error: "Your export could not be prepared." }, { status: 500 });
    meals.push(...(data ?? []));
    if (!data || data.length < 500) break;
  }

  const items: FoodItemRow[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await auth.supabase.from("food_items").select("*").order("created_at").range(offset, offset + 499);
    if (error) return NextResponse.json({ error: "Your export could not be prepared." }, { status: 500 });
    items.push(...(data ?? []));
    if (!data || data.length < 500) break;
  }
  const mealsWithImageLinks = await Promise.all(meals.map(async (meal) => {
    if (!meal.image_path) return { ...meal, image_url: null };
    const { data, error } = await auth.supabase.storage.from("meal-images").createSignedUrl(meal.image_path, 900);
    if (error || !data?.signedUrl) return null;
    return { ...meal, image_url: data.signedUrl };
  }));
  if (mealsWithImageLinks.some((meal) => meal === null)) return NextResponse.json({ error: "Your export could not be prepared." }, { status: 500 });
  const payload = {
    exported_at: new Date().toISOString(),
    account: { email: auth.user.email, profile: profile.data, goals: goals.data, preferences: preferences.data },
    meals: mealsWithImageLinks,
    food_items: items,
  };
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="calorie-ai-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
