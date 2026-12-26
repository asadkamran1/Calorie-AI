"use client";

import Link from "next/link";
import { ArrowRight, Flame, Plus, TrendingUp, Utensils } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import type { DashboardData } from "@/lib/app-data";
import { getDateKey, getLocalDateKeys, mealTotals } from "@/lib/meal-utils";

function ProgressBar({ label, consumed, goal, unit = "g", color }: { label: string; consumed: number; goal: number; unit?: string; color: string }) {
  const percent = goal > 0 ? Math.min(100, Math.round(consumed / goal * 100)) : 0;
  return <div>
    <div className="mb-2 flex items-center justify-between gap-3 text-sm"><span className="font-semibold">{label}</span><span className="tabular-nums text-[#64716a]">{Math.round(consumed)} / {goal}{unit}</span></div>
    <div className="h-2.5 overflow-hidden rounded-full bg-[#edf1ed]" role="progressbar" aria-label={`${label} consumed`} aria-valuenow={Math.round(consumed)} aria-valuemin={0} aria-valuemax={Math.max(1, goal)}><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${percent}%`, backgroundColor: color }} /></div>
  </div>;
}

export function Dashboard({ data }: { data: DashboardData }) {
  const { user, goals, meals, timezone } = data;
  const todayKey = getDateKey(new Date(), timezone);
  const todayMeals = meals.filter((meal) => getDateKey(new Date(meal.eaten_at), timezone) === todayKey);
  const totals = todayMeals.reduce((sum, meal) => {
    const mealSum = mealTotals(meal);
    return { calories: sum.calories + mealSum.calories, protein_g: sum.protein_g + mealSum.protein_g, carbs_g: sum.carbs_g + mealSum.carbs_g, fat_g: sum.fat_g + mealSum.fat_g };
  }, { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 });
  const weekDays = getLocalDateKeys(timezone, 7);
  const week = weekDays.map((key) => {
    const dayMeals = meals.filter((meal) => getDateKey(new Date(meal.eaten_at), timezone) === key);
    const calories = dayMeals.reduce((total, meal) => total + mealTotals(meal).calories, 0);
    const dayDate = new Date(`${key}T12:00:00`);
    return { key, label: new Intl.DateTimeFormat("en", { weekday: "short", timeZone: timezone }).format(dayDate), calories };
  });
  const maxCalories = Math.max(goals.calories, ...week.map((day) => day.calories), 1);
  const firstName = user?.name.trim().split(/\s+/)[0];

  return <AppShell signedIn={Boolean(user)} name={user?.name} email={user?.email}>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">{new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", timeZone: timezone }).format(new Date())}</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">{firstName ? `Good to see you, ${firstName}.` : "Your day, at a glance."}</h1><p className="mt-2 text-sm text-[#64716a]">A clear picture, one meal at a time.</p></div><Link href="/app/scan" className="button-primary"><Plus size={17} /> Add a meal</Link></div>
    {!user && <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#dce9df] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold">Explore your food journal</p><p className="mt-1 text-sm leading-6 text-[#64716a]">Sign in to analyze meals and keep your own nutrition history.</p></div><Link href="/auth/sign-in" className="button-secondary !min-h-10 !px-3 !text-sm">Sign in to start <ArrowRight size={15} /></Link></div>}
    {user && !user.verified && <div role="status" className="mt-6 rounded-xl border border-[#eedfbd] bg-[#fff9eb] p-4 text-sm text-[#74510d]">Verify your email address to analyze food and save meals.</div>}
    {data.error && <div role="alert" className="mt-6 rounded-xl border border-[#f1d8d5] bg-[#fff4f2] p-4 text-sm text-[#9b2c23]">{data.error}</div>}

    <div className="mt-7 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
      <section className="panel p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[#64716a]">Calories today</p><div className="mt-2 flex items-baseline gap-2"><span className="text-4xl font-semibold tracking-[-.05em] tabular-nums">{user ? Math.round(totals.calories).toLocaleString() : "—"}</span><span className="text-sm text-[#78837d]">of {user ? goals.calories.toLocaleString() : "your goal"}</span></div></div><span className="grid size-11 place-items-center rounded-xl bg-[#eaf4ef] text-[#145a43]"><Flame size={20} /></span></div>
        {user ? <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#edf1ed]" role="progressbar" aria-label="Daily calories consumed" aria-valuenow={Math.round(totals.calories)} aria-valuemin={0} aria-valuemax={goals.calories}><div className="h-full rounded-full bg-[#2d8061] transition-[width] duration-500" style={{ width: `${Math.min(100, totals.calories / goals.calories * 100)}%` }} /></div> : <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#edf1ed]" aria-hidden="true" />}
        <div className="mt-3 flex justify-between text-xs text-[#78837d]"><span>{user ? `${Math.max(0, goals.calories - Math.round(totals.calories)).toLocaleString()} kcal remaining` : "Sign in to see your daily progress"}</span><span>{user ? `${Math.round(totals.calories / goals.calories * 100)}%` : ""}</span></div>
        {user ? <div className="mt-6 grid gap-5 border-t border-[#edf0ed] pt-5 sm:grid-cols-3">
          <ProgressBar label="Protein" consumed={totals.protein_g} goal={goals.protein_g} color="#2d8061" />
          <ProgressBar label="Carbs" consumed={totals.carbs_g} goal={goals.carbs_g} color="#7c9a50" />
          <ProgressBar label="Fat" consumed={totals.fat_g} goal={goals.fat_g} color="#c08b3f" />
        </div> : <p className="mt-5 border-t border-[#edf0ed] pt-4 text-sm text-[#78837d]">Your macro progress appears after you sign in and log meals.</p>}
      </section>
      <section className="panel p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold text-[#64716a]">This week</p><h2 className="mt-1 text-lg font-bold">Calorie trend</h2></div><span className="grid size-10 place-items-center rounded-xl bg-[#f3f5f2] text-[#64716a]"><TrendingUp size={18} /></span></div>
        <div className="mt-6 flex h-[155px] items-end justify-between gap-2" role="img" aria-label={user ? `Calories by day this week: ${week.map((day) => `${day.label} ${Math.round(day.calories)} calories`).join(", ")}` : "Sign in to see your personal calorie trend."}>
          {week.map((day, index) => <div key={day.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] tabular-nums text-[#78837d]">{user && day.calories > 0 ? Math.round(day.calories) : ""}</span><div className={`w-full max-w-[28px] rounded-t-lg ${index === 6 ? "bg-[#145a43]" : "bg-[#cfe2d4]"}`} style={{ height: `${user && day.calories > 0 ? Math.max(8, day.calories / maxCalories * 100) : 3}%` }} /><span className="text-[11px] text-[#78837d]">{day.label}</span></div>)}
        </div>
        {!user && <p className="mt-3 text-xs text-[#78837d]">Your own saved meals appear here as you log them.</p>}
      </section>
    </div>

    <section className="panel mt-5 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4"><div><div className="flex items-center gap-2"><Utensils size={17} className="text-[#2d8061]" /><h2 className="text-lg font-bold">Today&apos;s meals</h2></div><p className="mt-1 text-sm text-[#78837d]">{user ? `${todayMeals.length} ${todayMeals.length === 1 ? "meal" : "meals"} logged today` : "Your food log will live here."}</p></div>{user && <Link href="/app/meals" className="inline-flex items-center gap-1 text-sm font-bold text-[#145a43] no-underline">View history <ArrowRight size={15} /></Link>}</div>
      {todayMeals.length > 0 ? <div className="mt-4 divide-y divide-[#edf0ed]">{todayMeals.slice(0, 5).map((meal) => {
        const sum = mealTotals(meal);
        return <div key={meal.id} className="flex items-center justify-between gap-4 py-4"><div className="min-w-0"><p className="truncate font-semibold">{meal.title}</p><p className="mt-1 text-xs capitalize text-[#78837d]">{meal.meal_type} · {new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: timezone }).format(new Date(meal.eaten_at))}</p></div><div className="shrink-0 text-right"><p className="font-bold tabular-nums">{Math.round(sum.calories).toLocaleString()} kcal</p><p className="mt-1 text-xs text-[#78837d]">P {Math.round(sum.protein_g)} · C {Math.round(sum.carbs_g)} · F {Math.round(sum.fat_g)} g</p></div></div>;
      })}</div> : <div className="mt-5 rounded-xl bg-[#f7f8f5] px-4 py-7 text-center"><p className="text-sm font-semibold">{user ? "No meals logged yet today." : "Your meal history starts when you sign in."}</p><p className="mt-1 text-xs text-[#78837d]">{user ? "Add a meal by taking a photo or entering foods manually." : "Explore the scanner, then sign in when you're ready to save meals."}</p><Link href={user ? "/app/scan" : "/auth/sign-in"} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#145a43] no-underline">{user ? "Add your first meal" : "Get started"} <ArrowRight size={15} /></Link></div>}
    </section>
  </AppShell>;
}
