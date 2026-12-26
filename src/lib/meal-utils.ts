import type { FoodItemRow, MealRow } from "@/lib/supabase/database.types";

export type MealWithItems = MealRow & { items: FoodItemRow[] };

export function getDateKey(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function getLocalDateKeys(timezone: string, count: number) {
  const todayKey = getDateKey(new Date(), timezone);
  const [year, month, day] = todayKey.split("-").map(Number);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1, day - (count - index - 1)));
    return date.toISOString().slice(0, 10);
  });
}

export function mealTotals(meal: MealWithItems) {
  return meal.items.reduce((totals, item) => ({
    calories: totals.calories + Number(item.calories),
    protein_g: totals.protein_g + Number(item.protein_g),
    carbs_g: totals.carbs_g + Number(item.carbs_g),
    fat_g: totals.fat_g + Number(item.fat_g),
  }), { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 });
}
