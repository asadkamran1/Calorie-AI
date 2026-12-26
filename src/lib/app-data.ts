import "server-only";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/server";
import type { FoodItemRow } from "@/lib/supabase/database.types";
import type { MealWithItems } from "@/lib/meal-utils";

export type AppUser = { email: string; name: string; verified: boolean };
export type NutritionGoals = { calories: number; protein_g: number; carbs_g: number; fat_g: number };
export type DashboardData = {
  user: AppUser | null;
  goals: NutritionGoals;
  meals: MealWithItems[];
  timezone: string;
  error?: string;
};

const defaultGoals: NutritionGoals = { calories: 2000, protein_g: 100, carbs_g: 250, fat_g: 70 };

export async function getAppUser(): Promise<AppUser | null> {
  if (!hasSupabaseConfig()) return null;
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) return null;
  if (!user) return null;
  const { data, error: profileError } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  if (profileError) throw new Error("The account profile could not be loaded.");
  return { email: user.email ?? "", name: data?.display_name || "", verified: Boolean(user.email_confirmed_at) };
}

export async function getDashboardData(): Promise<DashboardData> {
  const empty: DashboardData = { user: null, goals: defaultGoals, meals: [], timezone: "UTC" };
  if (!hasSupabaseConfig()) return empty;
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) return empty;
    if (!user) return empty;
    const [profile, goals, preferences, meals] = await Promise.all([
      supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
      supabase.from("nutrition_goals").select("calories,protein_g,carbs_g,fat_g").eq("user_id", user.id).maybeSingle(),
      supabase.from("user_preferences").select("timezone").eq("user_id", user.id).maybeSingle(),
      supabase.from("meals").select("*").gte("eaten_at", new Date(Date.now() - 8 * 86400000).toISOString()).order("eaten_at", { ascending: false }).limit(1000),
    ]);
    if (profile.error || goals.error || preferences.error || meals.error) return { ...empty, user: { email: user.email ?? "", name: "", verified: Boolean(user.email_confirmed_at) }, error: "Your dashboard data could not be loaded. Please refresh to try again." };
    const ids = (meals.data ?? []).map((meal) => meal.id);
    let rows: FoodItemRow[] = [];
    if (ids.length > 0) {
      const { data, error } = await supabase.from("food_items").select("*").in("meal_id", ids).order("created_at");
      if (error) return { ...empty, error: "Your meal details could not be loaded. Please refresh to try again." };
      rows = data ?? [];
    }
    const byMeal = new Map<string, FoodItemRow[]>();
    for (const item of rows) byMeal.set(item.meal_id, [...(byMeal.get(item.meal_id) ?? []), item]);
    return {
      user: { email: user.email ?? "", name: profile.data?.display_name ?? "", verified: Boolean(user.email_confirmed_at) },
      goals: goals.data ?? defaultGoals,
      meals: (meals.data ?? []).map((meal) => ({ ...meal, items: byMeal.get(meal.id) ?? [] })),
      timezone: preferences.data?.timezone ?? "UTC",
    };
  } catch {
    return { ...empty, error: "Your dashboard could not connect to your account. Please try again later." };
  }
}

