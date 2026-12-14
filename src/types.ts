export type Language = 'en' | 'hi';

export type MealSlot = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export type DifficultyLevel = 'Easy' | 'Medium';

export type CuisineRegion =
  | 'North Indian'
  | 'South Indian'
  | 'Gujarati'
  | 'Punjabi'
  | 'Maharashtrian';

export type FoodPreference =
  | 'healthy'
  | 'homemade'
  | 'weight_gain'
  | 'weight_loss'
  | 'high_protein'
  | 'vegetarian'
  | 'non_vegetarian'
  | 'budget_friendly'
  | 'quick'
  | 'kids_friendly'
  | 'traditional';

export type HealthRequirement =
  | 'diabetes_friendly'
  | 'low_sodium'
  | 'heart_conscious'
  | 'high_protein'
  | 'low_fat'
  | 'gluten_free'
  | 'lactose_free';

export interface RecipeIngredient {
  name: string;
  name_hi: string;
  quantity: number;
  unit: string;
  category: 'Vegetables' | 'Pantry & Grains' | 'Dairy & Protein' | 'Spices & Oil';
  is_staple?: boolean;
}

export interface Recipe {
  id: number;
  slug: string;
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  cuisine: CuisineRegion;
  meal_types: MealSlot[];
  diet_tags: FoodPreference[];
  health_tags: HealthRequirement[];
  is_vegetarian: boolean;
  contains_egg: boolean;
  contains_dairy: boolean;
  contains_gluten: boolean;
  prep_time: number;
  cook_time: number;
  total_time: number;
  difficulty: DifficultyLevel;
  base_servings: number;
  estimated_cost_inr: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  sodium_mg: number;
  image_url: string;
  is_leftover_friendly: boolean;
  is_kids_friendly: boolean;
  ingredients: RecipeIngredient[];
  steps_en: string[];
  steps_hi: string[];
}

export interface ScaledIngredient extends RecipeIngredient {
  scaled_quantity: number;
  display_quantity: string;
}

export interface RecommendedRecipe {
  recipe: Recipe;
  score: number;
  matched_ingredients: string[];
  missing_ingredients: RecipeIngredient[];
  scaled_ingredients: ScaledIngredient[];
  scaled_cost_inr: number;
  requested_servings: number;
  match_reasons_en: string[];
  match_reasons_hi: string[];
  recently_cooked: boolean;
}

export interface RecommendationRequest {
  availableIngredients?: string[];
  mealType?: MealSlot | 'any';
  maxTimeMinutes?: number;
  familySize?: number;
  maxBudgetInr?: number;
  preferences?: FoodPreference[];
  healthRequirements?: HealthRequirement[];
  cuisines?: CuisineRegion[];
  leftoverOnly?: boolean;
  limit?: number;
}

export interface RecommendationResponse {
  recommendations: RecommendedRecipe[];
  exactMatchCount: number;
  relaxedNoticeEn: string | null;
  relaxedNoticeHi: string | null;
  conflictSummaryEn: string | null;
  conflictSummaryHi: string | null;
}

export interface UserProfile {
  id: number;
  name: string;
  family_size: number;
  daily_budget_inr: number;
  preferred_language: Language;
  dietary_preferences: FoodPreference[];
  health_requirements: HealthRequirement[];
  preferred_cuisines: CuisineRegion[];
  updated_at: string;
}

export interface WeeklyPlanSlot {
  id: number;
  day_of_week: string;
  meal_slot: MealSlot;
  recipe_id: number;
  servings: number;
  recipe?: Recipe;
}

export interface ShoppingListItem {
  id: number;
  ingredient_name: string;
  quantity_display: string;
  category: 'Vegetables' | 'Pantry & Grains' | 'Dairy & Protein' | 'Spices & Oil';
  is_purchased: boolean;
  source_recipe_name: string;
  created_at: string;
}

export interface CookingHistoryItem {
  id: number;
  recipe_id: number;
  cooked_date: string;
  meal_slot: MealSlot;
  servings_cooked: number;
  notes: string;
  recipe?: Recipe;
}
