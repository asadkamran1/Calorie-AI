"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronDown, ChevronUp, LoaderCircle, Search, Trash2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { FoodItemEditor } from "@/components/food-item-editor";
import { mealTotals } from "@/lib/meal-utils";
import type { FoodItem } from "@/lib/nutrition";
import type { FoodItemRow, MealRow } from "@/lib/supabase/database.types";

type Meal = MealRow & { items: FoodItemRow[]; image_url?: string | null };
type MealType = Meal["meal_type"] | "all";

function toInputDate(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function toEditableItem(item: FoodItemRow): FoodItem {
  return {
    name: item.name, portion: item.portion, grams: Number(item.grams), calories: Number(item.calories),
    calorie_min: Number(item.calorie_min), calorie_max: Number(item.calorie_max), uncertainty: item.uncertainty,
    protein_g: Number(item.protein_g), carbs_g: Number(item.carbs_g), fat_g: Number(item.fat_g),
    fiber_g: Number(item.fiber_g), sugar_g: Number(item.sugar_g),
  };
}

export function MealHistory({ signedIn, name, email }: { signedIn: boolean; name?: string; email?: string }) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<MealType>("all");
  const [loading, setLoading] = useState(signedIn);
  const [error, setError] = useState("");
  const [activeEdit, setActiveEdit] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editValues, setEditValues] = useState<{ title: string; meal_type: Meal["meal_type"]; eaten_at: string; notes: string; image_path: string | null; items: FoodItem[] } | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ limit: "100" });
      if (search.trim()) params.set("q", search.trim());
      if (type !== "all") params.set("type", type);
      try {
        const response = await fetch(`/api/meals?${params}`, { signal: controller.signal, cache: "no-store" });
        const result = await response.json() as { meals?: Meal[]; error?: string };
        if (!response.ok) throw new Error(result.error || "Meals could not be loaded.");
        setMeals(result.meals ?? []);
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(caught instanceof Error ? caught.message : "Meals could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [search, signedIn, type]);

  function startEdit(meal: Meal) {
    setActiveEdit(meal.id);
    setEditValues({ title: meal.title, meal_type: meal.meal_type, eaten_at: toInputDate(meal.eaten_at), notes: meal.notes, image_path: meal.image_path, items: meal.items.map(toEditableItem) });
  }

  async function saveEdit(meal: Meal) {
    if (!editValues) return;
    if (!editValues.title.trim() || !editValues.eaten_at || Number.isNaN(new Date(editValues.eaten_at).getTime())) {
      setError("Enter a meal name and a valid date and time.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/meals/${meal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editValues, eaten_at: new Date(editValues.eaten_at).toISOString() }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Meal could not be updated.");
      setMeals((previous) => previous.map((entry) => entry.id === meal.id ? {
        ...entry,
        ...editValues,
        eaten_at: new Date(editValues.eaten_at).toISOString(),
        items: editValues.items.map((item, index) => ({ ...item, id: `${meal.id}-${index}`, meal_id: meal.id, created_at: new Date().toISOString() })),
      } : entry));
      setActiveEdit(null);
      setEditValues(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Meal could not be updated.");
    } finally { setSaving(false); }
  }

  async function deleteMeal(meal: Meal) {
    if (!window.confirm(`Delete “${meal.title}” and its food details? This cannot be undone.`)) return;
    setError("");
    try {
      const response = await fetch(`/api/meals/${meal.id}`, { method: "DELETE" });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Meal could not be deleted.");
      setMeals((previous) => previous.filter((entry) => entry.id !== meal.id));
      if (activeEdit === meal.id) { setActiveEdit(null); setEditValues(null); }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Meal could not be deleted.");
    }
  }

  return <AppShell signedIn={signedIn} name={name} email={email}>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">Your journal</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Meal history</h1><p className="mt-2 text-sm text-[#64716a]">Review, correct, or remove anything you&apos;ve saved.</p></div><Link href="/app/scan" className="button-primary">Add a meal</Link></div>
    {!signedIn ? <div className="panel mt-7 p-7 text-center"><CalendarDays size={25} className="mx-auto text-[#2d8061]" /><h2 className="mt-3 font-bold">Your journal is waiting for you.</h2><p className="mt-2 text-sm text-[#64716a]">Sign in to save meals and see your history here.</p><Link href="/auth/sign-in" className="button-primary mt-5 !min-h-10 !px-4 !text-sm">Sign in to continue</Link></div> : <>
      <section className="panel mt-7 p-4 sm:p-5"><div className="grid gap-3 sm:grid-cols-[1fr_190px]"><label className="relative"><span className="sr-only">Search meals</span><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78837d]" /><input className="field !pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search meal names" maxLength={100} /></label><label><span className="sr-only">Filter by meal type</span><select className="field" value={type} onChange={(event) => setType(event.target.value as MealType)}><option value="all">All meal types</option><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snacks</option></select></label></div></section>
      {error && <p role="alert" className="mt-4 rounded-xl border border-[#f1d8d5] bg-[#fff4f2] p-4 text-sm text-[#9b2c23]">{error}</p>}
      {loading ? <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#64716a]"><LoaderCircle size={18} className="animate-spin" />Loading your meals…</div> : meals.length === 0 ? <div className="panel mt-5 p-10 text-center"><p className="font-bold">{search || type !== "all" ? "No meals match those filters." : "No meals saved yet."}</p><p className="mt-2 text-sm text-[#64716a]">{search || type !== "all" ? "Try another search or clear the meal type filter." : "When you add meals, they’ll appear here for you to review."}</p>{!search && type === "all" && <Link href="/app/scan" className="button-primary mt-5 !min-h-10 !px-4 !text-sm">Add your first meal</Link>}</div> :
        <div className="mt-5 grid gap-3">{meals.map((meal) => {
          const totals = mealTotals(meal);
          const editing = activeEdit === meal.id && editValues !== null;
          return <article key={meal.id} className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-bold">{meal.title}</h2><span className="rounded-full bg-[#f2f5f2] px-2.5 py-1 text-[11px] font-semibold capitalize text-[#56625b]">{meal.meal_type}</span></div><p className="mt-1 text-xs text-[#78837d]">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(meal.eaten_at))} · {meal.items.length} {meal.items.length === 1 ? "food" : "foods"}</p><p className="mt-2 text-sm text-[#64716a]">{meal.items.map((item) => item.name).join(" · ")}</p></div>
              <div className="flex w-full items-center justify-between gap-3 sm:w-auto"><div className="text-right"><p className="font-bold tabular-nums">{Math.round(totals.calories).toLocaleString()} kcal</p><p className="mt-1 text-xs text-[#78837d]">P {Math.round(totals.protein_g)} · C {Math.round(totals.carbs_g)} · F {Math.round(totals.fat_g)} g</p></div><div className="flex gap-1"><button type="button" aria-label={`${editing ? "Close" : "Edit"} ${meal.title}`} onClick={() => editing ? (setActiveEdit(null), setEditValues(null)) : startEdit(meal)} className="grid size-9 place-items-center rounded-lg text-[#64716a] hover:bg-[#f2f5f2]">{editing ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</button><button type="button" aria-label={`Delete ${meal.title}`} onClick={() => deleteMeal(meal)} className="grid size-9 place-items-center rounded-lg text-[#78837d] hover:bg-[#fff2f1] hover:text-[#b42318]"><Trash2 size={16} /></button></div></div>
            </div>
            {meal.image_url && <div role="img" aria-label={`Saved photo for ${meal.title}`} className="h-56 border-t border-[#edf0ed] bg-[#f7f8f5] bg-contain bg-center bg-no-repeat p-3" style={{ backgroundImage: `url("${meal.image_url}")` }} />}
            {editing && editValues && <div className="border-t border-[#edf0ed] bg-[#fbfcfa] p-4 sm:p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Meal name<input className="field !min-h-10 text-sm font-normal" value={editValues.title} onChange={(event) => setEditValues({ ...editValues, title: event.target.value })} maxLength={120} /></label>
                <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Meal type<select className="field !min-h-10 text-sm font-normal" value={editValues.meal_type} onChange={(event) => setEditValues({ ...editValues, meal_type: event.target.value as Meal["meal_type"] })}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option></select></label>
                <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Date and time<input className="field !min-h-10 text-sm font-normal" type="datetime-local" value={editValues.eaten_at} onChange={(event) => setEditValues({ ...editValues, eaten_at: event.target.value })} /></label>
                <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Notes<input className="field !min-h-10 text-sm font-normal" value={editValues.notes} onChange={(event) => setEditValues({ ...editValues, notes: event.target.value })} maxLength={1000} /></label>
              </div>
              <div className="mt-4"><FoodItemEditor items={editValues.items} onChange={(items) => setEditValues({ ...editValues, items })} /></div>
              <div className="mt-4 flex justify-end"><button type="button" onClick={() => saveEdit(meal)} disabled={saving || !editValues.items.length} className="button-primary !min-h-10 !px-4 !text-sm">{saving && <LoaderCircle size={15} className="animate-spin" />}Save changes</button></div>
            </div>}
          </article>;
        })}</div>}
      <p className="mt-4 text-xs text-[#78837d]">Showing up to 100 meals. Nutritional values remain estimates.</p>
    </>}
  </AppShell>;
}
