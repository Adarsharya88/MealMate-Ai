import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { SEED_RECIPES } from './recipesData.ts';
import type {
  CookingHistoryItem,
  MealSlot,
  Recipe,
  ShoppingListItem,
  UserProfile,
  WeeklyPlanSlot
} from '../src/types.ts';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'meal_planner.db');
export const db = new DatabaseSync(dbPath);

export function initDatabase(): void {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      description_en TEXT NOT NULL,
      description_hi TEXT NOT NULL,
      cuisine TEXT NOT NULL,
      meal_types_json TEXT NOT NULL,
      diet_tags_json TEXT NOT NULL,
      health_tags_json TEXT NOT NULL,
      is_vegetarian INTEGER NOT NULL,
      contains_egg INTEGER NOT NULL,
      contains_dairy INTEGER NOT NULL,
      contains_gluten INTEGER NOT NULL,
      prep_time INTEGER NOT NULL,
      cook_time INTEGER NOT NULL,
      total_time INTEGER NOT NULL,
      difficulty TEXT NOT NULL,
      base_servings INTEGER NOT NULL,
      estimated_cost_inr INTEGER NOT NULL,
      calories INTEGER NOT NULL,
      protein_g REAL NOT NULL,
      carbs_g REAL NOT NULL,
      fat_g REAL NOT NULL,
      sodium_mg INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      is_leftover_friendly INTEGER NOT NULL,
      is_kids_friendly INTEGER NOT NULL,
      ingredients_json TEXT NOT NULL,
      steps_en_json TEXT NOT NULL,
      steps_hi_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      family_size INTEGER NOT NULL,
      daily_budget_inr INTEGER NOT NULL,
      preferred_language TEXT NOT NULL,
      dietary_preferences_json TEXT NOT NULL,
      health_requirements_json TEXT NOT NULL,
      preferred_cuisines_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS favourites (
      recipe_id INTEGER PRIMARY KEY REFERENCES recipes(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cooking_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      cooked_date TEXT NOT NULL,
      meal_slot TEXT NOT NULL,
      servings_cooked INTEGER NOT NULL,
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS weekly_plan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_of_week TEXT NOT NULL,
      meal_slot TEXT NOT NULL,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      servings INTEGER NOT NULL,
      UNIQUE(day_of_week, meal_slot)
    );

    CREATE TABLE IF NOT EXISTS shopping_list (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ingredient_name TEXT NOT NULL,
      quantity_display TEXT NOT NULL,
      category TEXT NOT NULL,
      is_purchased INTEGER NOT NULL DEFAULT 0,
      source_recipe_name TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  seedRecipes();
  seedDefaultUserData();
}

function seedRecipes(): void {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM recipes').get() as { count: number };
  if (existing.count > 0) return;

  const insert = db.prepare(`
    INSERT INTO recipes (
      slug, name_en, name_hi, description_en, description_hi, cuisine,
      meal_types_json, diet_tags_json, health_tags_json,
      is_vegetarian, contains_egg, contains_dairy, contains_gluten,
      prep_time, cook_time, total_time, difficulty, base_servings,
      estimated_cost_inr, calories, protein_g, carbs_g, fat_g, sodium_mg,
      image_url, is_leftover_friendly, is_kids_friendly,
      ingredients_json, steps_en_json, steps_hi_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const r of SEED_RECIPES) {
    insert.run(
      r.slug,
      r.name_en,
      r.name_hi,
      r.description_en,
      r.description_hi,
      r.cuisine,
      JSON.stringify(r.meal_types),
      JSON.stringify(r.diet_tags),
      JSON.stringify(r.health_tags),
      r.is_vegetarian ? 1 : 0,
      r.contains_egg ? 1 : 0,
      r.contains_dairy ? 1 : 0,
      r.contains_gluten ? 1 : 0,
      r.prep_time,
      r.cook_time,
      r.total_time,
      r.difficulty,
      r.base_servings,
      r.estimated_cost_inr,
      r.calories,
      r.protein_g,
      r.carbs_g,
      r.fat_g,
      r.sodium_mg,
      r.image_url,
      r.is_leftover_friendly ? 1 : 0,
      r.is_kids_friendly ? 1 : 0,
      JSON.stringify(r.ingredients),
      JSON.stringify(r.steps_en),
      JSON.stringify(r.steps_hi)
    );
  }
}

function seedDefaultUserData(): void {
  const profileCount = db.prepare('SELECT COUNT(*) AS count FROM user_profile').get() as { count: number };
  if (profileCount.count === 0) {
    db.prepare(`
      INSERT INTO user_profile (
        id, name, family_size, daily_budget_inr, preferred_language,
        dietary_preferences_json, health_requirements_json, preferred_cuisines_json, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Sunita Sharma',
      4,
      450,
      'en',
      JSON.stringify(['homemade', 'vegetarian', 'healthy']),
      JSON.stringify([]),
      JSON.stringify(['North Indian', 'South Indian', 'Gujarati']),
      new Date().toISOString()
    );
  }

  const favCount = db.prepare('SELECT COUNT(*) AS count FROM favourites').get() as { count: number };
  if (favCount.count === 0) {
    const sampleIds = db.prepare('SELECT id FROM recipes WHERE slug IN (?, ?, ?)').all(
      'yellow-dal-tadka-jeera-rice',
      'kanda-batata-poha',
      'paneer-bhurji-phulka'
    ) as { id: number }[];
    const insertFav = db.prepare('INSERT OR IGNORE INTO favourites (recipe_id, created_at) VALUES (?, ?)');
    for (const row of sampleIds) {
      insertFav.run(row.id, new Date().toISOString());
    }
  }

  const historyCount = db.prepare('SELECT COUNT(*) AS count FROM cooking_history').get() as { count: number };
  if (historyCount.count === 0) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().slice(0, 10);
    const dalRow = db.prepare('SELECT id FROM recipes WHERE slug = ?').get('yellow-dal-tadka-jeera-rice') as { id: number } | undefined;
    const pohaRow = db.prepare('SELECT id FROM recipes WHERE slug = ?').get('kanda-batata-poha') as { id: number } | undefined;
    if (dalRow) {
      db.prepare('INSERT INTO cooking_history (recipe_id, cooked_date, meal_slot, servings_cooked, notes) VALUES (?, ?, ?, ?, ?)').run(
        dalRow.id,
        yesterday,
        'lunch',
        4,
        'Family loved the garlic tadka'
      );
    }
    if (pohaRow) {
      db.prepare('INSERT INTO cooking_history (recipe_id, cooked_date, meal_slot, servings_cooked, notes) VALUES (?, ?, ?, ?, ?)').run(
        pohaRow.id,
        twoDaysAgo,
        'breakfast',
        4,
        'Ready in 15 mins before school'
      );
    }
  }

  const planCount = db.prepare('SELECT COUNT(*) AS count FROM weekly_plan').get() as { count: number };
  if (planCount.count === 0) {
    seedInitialWeeklyPlan();
  }

  const shopCount = db.prepare('SELECT COUNT(*) AS count FROM shopping_list').get() as { count: number };
  if (shopCount.count === 0) {
    const now = new Date().toISOString();
    const insertShop = db.prepare(
      'INSERT INTO shopping_list (ingredient_name, quantity_display, category, is_purchased, source_recipe_name, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertShop.run('Paneer', '250 grams', 'Dairy & Protein', 0, 'Homestyle Paneer Bhurji & Phulka', now);
    insertShop.run('Fresh Coriander & Curry Leaves', '2 bunches', 'Vegetables', 0, 'Daily Kitchen Essentials', now);
    insertShop.run('Toor Dal', '1 kg', 'Pantry & Grains', 1, 'Yellow Dal Tadka & Jeera Rice', now);
  }
}

function seedInitialWeeklyPlan(): void {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const allRecipes = getAllRecipes().filter((r) => r.is_vegetarian);
  const bySlot: Record<MealSlot, Recipe[]> = {
    breakfast: allRecipes.filter((r) => r.meal_types.includes('breakfast')),
    lunch: allRecipes.filter((r) => r.meal_types.includes('lunch')),
    snacks: allRecipes.filter((r) => r.meal_types.includes('snacks')),
    dinner: allRecipes.filter((r) => r.meal_types.includes('dinner'))
  };

  const insert = db.prepare(
    'INSERT OR REPLACE INTO weekly_plan (day_of_week, meal_slot, recipe_id, servings) VALUES (?, ?, ?, ?)'
  );

  const slots: MealSlot[] = ['breakfast', 'lunch', 'snacks', 'dinner'];
  days.forEach((day, dayIdx) => {
    slots.forEach((slot, slotIdx) => {
      const pool = bySlot[slot];
      if (pool.length > 0) {
        const chosen = pool[(dayIdx + slotIdx * 2) % pool.length];
        insert.run(day, slot, chosen.id, 4);
      }
    });
  });
}

function rowToRecipe(row: Record<string, unknown>): Recipe {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name_en: String(row.name_en),
    name_hi: String(row.name_hi),
    description_en: String(row.description_en),
    description_hi: String(row.description_hi),
    cuisine: row.cuisine as Recipe['cuisine'],
    meal_types: JSON.parse(String(row.meal_types_json)),
    diet_tags: JSON.parse(String(row.diet_tags_json)),
    health_tags: JSON.parse(String(row.health_tags_json)),
    is_vegetarian: Boolean(row.is_vegetarian),
    contains_egg: Boolean(row.contains_egg),
    contains_dairy: Boolean(row.contains_dairy),
    contains_gluten: Boolean(row.contains_gluten),
    prep_time: Number(row.prep_time),
    cook_time: Number(row.cook_time),
    total_time: Number(row.total_time),
    difficulty: row.difficulty as Recipe['difficulty'],
    base_servings: Number(row.base_servings),
    estimated_cost_inr: Number(row.estimated_cost_inr),
    calories: Number(row.calories),
    protein_g: Number(row.protein_g),
    carbs_g: Number(row.carbs_g),
    fat_g: Number(row.fat_g),
    sodium_mg: Number(row.sodium_mg),
    image_url: String(row.image_url),
    is_leftover_friendly: Boolean(row.is_leftover_friendly),
    is_kids_friendly: Boolean(row.is_kids_friendly),
    ingredients: JSON.parse(String(row.ingredients_json)),
    steps_en: JSON.parse(String(row.steps_en_json)),
    steps_hi: JSON.parse(String(row.steps_hi_json))
  };
}

export function getAllRecipes(): Recipe[] {
  const rows = db.prepare('SELECT * FROM recipes ORDER BY id ASC').all() as Record<string, unknown>[];
  return rows.map(rowToRecipe);
}

export function getRecipeById(id: number): Recipe | null {
  const row = db.prepare('SELECT * FROM recipes WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? rowToRecipe(row) : null;
}

export function getUserProfile(): UserProfile {
  const row = db.prepare('SELECT * FROM user_profile WHERE id = 1').get() as Record<string, unknown>;
  return {
    id: Number(row.id),
    name: String(row.name),
    family_size: Number(row.family_size),
    daily_budget_inr: Number(row.daily_budget_inr),
    preferred_language: row.preferred_language === 'hi' ? 'hi' : 'en',
    dietary_preferences: JSON.parse(String(row.dietary_preferences_json)),
    health_requirements: JSON.parse(String(row.health_requirements_json)),
    preferred_cuisines: JSON.parse(String(row.preferred_cuisines_json)),
    updated_at: String(row.updated_at)
  };
}

export function updateUserProfile(input: Partial<UserProfile>): UserProfile {
  const current = getUserProfile();
  const next: UserProfile = {
    ...current,
    ...input,
    id: 1,
    updated_at: new Date().toISOString()
  };

  db.prepare(`
    UPDATE user_profile
    SET name = ?, family_size = ?, daily_budget_inr = ?, preferred_language = ?,
        dietary_preferences_json = ?, health_requirements_json = ?, preferred_cuisines_json = ?, updated_at = ?
    WHERE id = 1
  `).run(
    next.name,
    Math.max(1, Math.min(20, Number(next.family_size) || 4)),
    Math.max(50, Number(next.daily_budget_inr) || 350),
    next.preferred_language,
    JSON.stringify(next.dietary_preferences),
    JSON.stringify(next.health_requirements),
    JSON.stringify(next.preferred_cuisines),
    next.updated_at
  );

  return getUserProfile();
}

export function getFavouriteIds(): number[] {
  const rows = db.prepare('SELECT recipe_id FROM favourites ORDER BY created_at DESC').all() as { recipe_id: number }[];
  return rows.map((r) => r.recipe_id);
}

export function getFavouriteRecipes(): Recipe[] {
  const rows = db
    .prepare('SELECT r.* FROM recipes r INNER JOIN favourites f ON r.id = f.recipe_id ORDER BY f.created_at DESC')
    .all() as Record<string, unknown>[];
  return rows.map(rowToRecipe);
}

export function addFavourite(recipeId: number): void {
  db.prepare('INSERT OR IGNORE INTO favourites (recipe_id, created_at) VALUES (?, ?)').run(recipeId, new Date().toISOString());
}

export function removeFavourite(recipeId: number): void {
  db.prepare('DELETE FROM favourites WHERE recipe_id = ?').run(recipeId);
}

export function getCookingHistory(limit = 30): CookingHistoryItem[] {
  const rows = db
    .prepare('SELECT * FROM cooking_history ORDER BY cooked_date DESC, id DESC LIMIT ?')
    .all(limit) as Record<string, unknown>[];
  const recipeMap = new Map(getAllRecipes().map((r) => [r.id, r]));
  return rows.map((row) => ({
    id: Number(row.id),
    recipe_id: Number(row.recipe_id),
    cooked_date: String(row.cooked_date),
    meal_slot: row.meal_slot as MealSlot,
    servings_cooked: Number(row.servings_cooked),
    notes: String(row.notes),
    recipe: recipeMap.get(Number(row.recipe_id))
  }));
}

export function addCookingHistory(recipeId: number, mealSlot: MealSlot, servings: number, notes = ''): CookingHistoryItem {
  const today = new Date().toISOString().slice(0, 10);
  const res = db
    .prepare('INSERT INTO cooking_history (recipe_id, cooked_date, meal_slot, servings_cooked, notes) VALUES (?, ?, ?, ?, ?)')
    .run(recipeId, today, mealSlot, servings, notes);
  const id = Number(res.lastInsertRowid);
  const recipe = getRecipeById(recipeId) || undefined;
  return {
    id,
    recipe_id: recipeId,
    cooked_date: today,
    meal_slot: mealSlot,
    servings_cooked: servings,
    notes,
    recipe
  };
}

export function getWeeklyPlan(): WeeklyPlanSlot[] {
  const rows = db.prepare('SELECT * FROM weekly_plan ORDER BY id ASC').all() as Record<string, unknown>[];
  const recipeMap = new Map(getAllRecipes().map((r) => [r.id, r]));
  return rows.map((row) => ({
    id: Number(row.id),
    day_of_week: String(row.day_of_week),
    meal_slot: row.meal_slot as MealSlot,
    recipe_id: Number(row.recipe_id),
    servings: Number(row.servings),
    recipe: recipeMap.get(Number(row.recipe_id))
  }));
}

export function updateWeeklyPlanSlot(dayOfWeek: string, mealSlot: MealSlot, recipeId: number, servings: number): WeeklyPlanSlot[] {
  db.prepare('INSERT OR REPLACE INTO weekly_plan (day_of_week, meal_slot, recipe_id, servings) VALUES (?, ?, ?, ?)').run(
    dayOfWeek,
    mealSlot,
    recipeId,
    servings
  );
  return getWeeklyPlan();
}

export function replaceWeeklyPlan(entries: { day_of_week: string; meal_slot: MealSlot; recipe_id: number; servings: number }[]): WeeklyPlanSlot[] {
  db.prepare('DELETE FROM weekly_plan').run();
  const insert = db.prepare('INSERT INTO weekly_plan (day_of_week, meal_slot, recipe_id, servings) VALUES (?, ?, ?, ?)');
  for (const e of entries) {
    insert.run(e.day_of_week, e.meal_slot, e.recipe_id, e.servings);
  }
  return getWeeklyPlan();
}

export function getShoppingList(): ShoppingListItem[] {
  const rows = db.prepare('SELECT * FROM shopping_list ORDER BY is_purchased ASC, category ASC, id DESC').all() as Record<string, unknown>[];
  return rows.map((row) => ({
    id: Number(row.id),
    ingredient_name: String(row.ingredient_name),
    quantity_display: String(row.quantity_display),
    category: row.category as ShoppingListItem['category'],
    is_purchased: Boolean(row.is_purchased),
    source_recipe_name: String(row.source_recipe_name),
    created_at: String(row.created_at)
  }));
}

export function addShoppingItem(
  ingredientName: string,
  quantityDisplay: string,
  category: ShoppingListItem['category'],
  sourceRecipeName = ''
): ShoppingListItem {
  const existing = db
    .prepare('SELECT id FROM shopping_list WHERE LOWER(ingredient_name) = LOWER(?) AND is_purchased = 0')
    .get(ingredientName.trim()) as { id: number } | undefined;

  if (existing) {
    db.prepare('UPDATE shopping_list SET quantity_display = ?, source_recipe_name = ? WHERE id = ?').run(
      quantityDisplay,
      sourceRecipeName || 'Combined Kitchen Need',
      existing.id
    );
    const updated = db.prepare('SELECT * FROM shopping_list WHERE id = ?').get(existing.id) as Record<string, unknown>;
    return {
      id: Number(updated.id),
      ingredient_name: String(updated.ingredient_name),
      quantity_display: String(updated.quantity_display),
      category: updated.category as ShoppingListItem['category'],
      is_purchased: Boolean(updated.is_purchased),
      source_recipe_name: String(updated.source_recipe_name),
      created_at: String(updated.created_at)
    };
  }

  const now = new Date().toISOString();
  const res = db
    .prepare('INSERT INTO shopping_list (ingredient_name, quantity_display, category, is_purchased, source_recipe_name, created_at) VALUES (?, ?, ?, 0, ?, ?)')
    .run(ingredientName.trim(), quantityDisplay.trim() || 'As needed', category, sourceRecipeName, now);

  return {
    id: Number(res.lastInsertRowid),
    ingredient_name: ingredientName.trim(),
    quantity_display: quantityDisplay.trim() || 'As needed',
    category,
    is_purchased: false,
    source_recipe_name: sourceRecipeName,
    created_at: now
  };
}

export function toggleShoppingItem(id: number, isPurchased: boolean): void {
  db.prepare('UPDATE shopping_list SET is_purchased = ? WHERE id = ?').run(isPurchased ? 1 : 0, id);
}

export function deleteShoppingItem(id: number): void {
  db.prepare('DELETE FROM shopping_list WHERE id = ?').run(id);
}

export function clearPurchasedShoppingItems(): void {
  db.prepare('DELETE FROM shopping_list WHERE is_purchased = 1').run();
}
