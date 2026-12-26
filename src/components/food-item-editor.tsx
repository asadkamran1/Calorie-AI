"use client";

import { Plus, Trash2 } from "lucide-react";
import type { FoodItem } from "@/lib/nutrition";

const uncertaintyLevels = ["low", "medium", "high"] as const;

const numericFields = [
  ["grams", "Weight (g)", 5000],
  ["calories", "Calories (kcal)", 10000],
  ["calorie_min", "Range min", 10000],
  ["calorie_max", "Range max", 10000],
  ["protein_g", "Protein (g)", 1000],
  ["carbs_g", "Carbs (g)", 1000],
  ["fat_g", "Fat (g)", 1000],
  ["fiber_g", "Fiber (g)", 1000],
  ["sugar_g", "Sugar (g)", 1000],
] as const;

export function FoodItemEditor({ items, onChange }: { items: FoodItem[]; onChange: (items: FoodItem[]) => void }) {
  function update(index: number, patch: Partial<FoodItem>) {
    onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
  }
  function addItem() {
    onChange([...items, {
      name: "", portion: "", grams: 100, calories: 0, calorie_min: 0, calorie_max: 0,
      uncertainty: "high", protein_g: 0, carbs_g: 0, fat_g: 0, fiber_g: 0, sugar_g: 0,
    }]);
  }

  return <div className="grid gap-3">
    {items.map((item, index) => <fieldset key={index} className="rounded-2xl border border-[#e3e9e4] bg-white p-4">
      <legend className="sr-only">Food item {index + 1}</legend>
      <div className="flex items-start gap-3">
        <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Food name<input className="field !min-h-10 !py-2 text-sm font-normal" value={item.name} maxLength={100} onChange={(event) => update(index, { name: event.target.value })} placeholder="e.g. cooked rice" /></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Portion description<input className="field !min-h-10 !py-2 text-sm font-normal" value={item.portion} maxLength={120} onChange={(event) => update(index, { portion: event.target.value })} placeholder="e.g. 1 cup" /></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Confidence<select className="field !min-h-10 !py-2 text-sm font-normal" value={item.uncertainty} onChange={(event) => update(index, { uncertainty: event.target.value as FoodItem["uncertainty"] })}>{uncertaintyLevels.map((level) => <option key={level} value={level}>{level[0].toUpperCase() + level.slice(1)} uncertainty</option>)}</select></label>
        </div>
        <button type="button" aria-label={`Remove ${item.name || `food item ${index + 1}`}`} onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} className="mt-7 grid size-9 shrink-0 place-items-center rounded-lg text-[#78837d] hover:bg-[#fff2f1] hover:text-[#b42318]"><Trash2 size={16} /></button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {numericFields.map(([key, label, max]) => <label key={key} className="grid gap-1 text-[11px] font-semibold text-[#78837d]">{label}<input className="field !min-h-9 !rounded-lg !px-2 !py-1 text-sm font-normal tabular-nums" type="number" min={0} max={max} step="0.1" value={item[key]} onChange={(event) => update(index, { [key]: Number(event.target.value) })} /></label>)}
      </div>
    </fieldset>)}
    <button type="button" onClick={addItem} className="button-secondary min-h-10 justify-self-start !px-3 !text-sm"><Plus size={16} /> Add food item</button>
  </div>;
}
