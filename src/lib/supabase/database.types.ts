export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type FoodItemRow = {
  id: string;
  meal_id: string;
  name: string;
  portion: string;
  grams: number;
  calories: number;
  calorie_min: number;
  calorie_max: number;
  uncertainty: "low" | "medium" | "high";
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  sugar_g: number;
  created_at: string;
};

export type MealRow = {
  id: string;
  user_id: string;
  title: string;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
  eaten_at: string;
  notes: string;
  image_path: string | null;
  created_at: string;
  updated_at: string;
};

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        { id: string; display_name: string; created_at: string; updated_at: string },
        { id: string; display_name?: string }
      >;
      nutrition_goals: Table<
        { user_id: string; calories: number; protein_g: number; carbs_g: number; fat_g: number; updated_at: string },
        { user_id: string; calories?: number; protein_g?: number; carbs_g?: number; fat_g?: number }
      >;
      user_preferences: Table<
        { user_id: string; timezone: string; units: "metric" | "imperial"; updated_at: string },
        { user_id: string; timezone?: string; units?: "metric" | "imperial" }
      >;
      meals: Table<MealRow, Omit<MealRow, "id" | "created_at" | "updated_at"> & { id?: string; image_path?: string | null }>;
      food_items: Table<FoodItemRow, Omit<FoodItemRow, "id" | "created_at"> & { id?: string }>;
      ai_usage: Table<
        { id: string; user_id: string; request_id: string; created_at: string },
        { user_id: string; request_id: string }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      consume_ai_usage: { Args: { p_request_id: string }; Returns: boolean };
      save_meal: { Args: { p_meal: Json; p_items: Json; p_meal_id?: string | null }; Returns: string };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
