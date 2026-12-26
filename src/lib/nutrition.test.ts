import assert from "node:assert/strict";
import test from "node:test";
import { analysisSchema, foodItemSchema, goalsSchema } from "@/lib/nutrition";

const food = {
  name: "Rice",
  portion: "1 cup cooked",
  grams: 160,
  calories: 205,
  calorie_min: 170,
  calorie_max: 250,
  uncertainty: "medium",
  protein_g: 4,
  carbs_g: 45,
  fat_g: 0.4,
  fiber_g: 1,
  sugar_g: 0.1,
};

test("accepts a nutrition item with a bounded calorie estimate", () => {
  assert.equal(foodItemSchema.safeParse(food).success, true);
});

test("rejects nutrition calories outside the stated range", () => {
  assert.equal(foodItemSchema.safeParse({ ...food, calories: 300 }).success, false);
});

test("requires food items only when an image result is classified as food", () => {
  assert.equal(analysisSchema.safeParse({ status: "foods", message: "Rice is visible.", foods: [food] }).success, true);
  assert.equal(analysisSchema.safeParse({ status: "foods", message: "Food is visible.", foods: [] }).success, false);
  assert.equal(analysisSchema.safeParse({ status: "unclear", message: "Not enough detail.", foods: [] }).success, true);
});

test("rejects calorie goals outside supported bounds", () => {
  assert.equal(goalsSchema.safeParse({ calories: 2000, protein_g: 100, carbs_g: 250, fat_g: 70 }).success, true);
  assert.equal(goalsSchema.safeParse({ calories: 0, protein_g: 100, carbs_g: 250, fat_g: 70 }).success, false);
});
