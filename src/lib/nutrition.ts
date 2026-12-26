import { z } from "zod";

export const mealTypes = ["breakfast", "lunch", "dinner", "snack"] as const;
export const uncertaintyLevels = ["low", "medium", "high"] as const;

export const foodItemSchema = z.object({
  name: z.string().trim().min(1).max(100),
  portion: z.string().trim().max(120),
  grams: z.number().min(0.1).max(5000),
  calories: z.number().min(0).max(10000),
  calorie_min: z.number().min(0).max(10000),
  calorie_max: z.number().min(0).max(10000),
  uncertainty: z.enum(uncertaintyLevels),
  protein_g: z.number().min(0).max(1000),
  carbs_g: z.number().min(0).max(1000),
  fat_g: z.number().min(0).max(1000),
  fiber_g: z.number().min(0).max(1000),
  sugar_g: z.number().min(0).max(1000),
}).superRefine((item, context) => {
  if (item.calorie_min > item.calories || item.calories > item.calorie_max) {
    context.addIssue({ code: "custom", message: "Calories must fall inside the estimated range.", path: ["calories"] });
  }
});

export const analysisSchema = z.object({
  status: z.enum(["foods", "unclear", "non_food"]),
  message: z.string().trim().min(1).max(240),
  foods: z.array(foodItemSchema).max(30),
}).superRefine((analysis, context) => {
  if (analysis.status === "foods" && analysis.foods.length === 0) {
    context.addIssue({ code: "custom", message: "A food result must include at least one identified item.", path: ["foods"] });
  }
  if (analysis.status !== "foods" && analysis.foods.length !== 0) {
    context.addIssue({ code: "custom", message: "Unclear and non-food results cannot contain nutrition items.", path: ["foods"] });
  }
});

export const mealInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  meal_type: z.enum(mealTypes),
  eaten_at: z.iso.datetime({ offset: true }),
  notes: z.string().trim().max(1000).default(""),
  image_path: z.string().max(300).nullable().optional(),
  items: z.array(foodItemSchema).min(1).max(30),
});

export const goalsSchema = z.object({
  calories: z.number().int().min(500).max(10000),
  protein_g: z.number().int().min(0).max(1000),
  carbs_g: z.number().int().min(0).max(1500),
  fat_g: z.number().int().min(0).max(1000),
});

export const profileSchema = z.object({
  display_name: z.string().trim().max(80),
  units: z.enum(["metric", "imperial"]),
  timezone: z.string().trim().min(1).max(80),
});

export type FoodItem = z.infer<typeof foodItemSchema>;
export type AnalysisResult = z.infer<typeof analysisSchema>;
export type MealInput = z.infer<typeof mealInputSchema>;
