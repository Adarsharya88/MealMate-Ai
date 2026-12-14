import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import {
  addCookingHistory,
  addFavourite,
  addShoppingItem,
  clearPurchasedShoppingItems,
  deleteShoppingItem,
  getAllRecipes,
  getCookingHistory,
  getFavouriteIds,
  getFavouriteRecipes,
  getRecipeById,
  getShoppingList,
  getUserProfile,
  getWeeklyPlan,
  initDatabase,
  removeFavourite,
  replaceWeeklyPlan,
  toggleShoppingItem,
  updateUserProfile,
  updateWeeklyPlanSlot
} from './server/db.ts';
import {
  formatScaledQty,
  generateBalancedWeeklyPlan,
  recommendRecipes,
  scaleRecipeIngredients
} from './server/recommendationEngine.ts';
import type { MealSlot, RecommendationRequest, ShoppingListItem } from './src/types.ts';

async function startServer() {
  initDatabase();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Get all recipes with optional lightweight query filtering
  app.get('/api/recipes', (req, res) => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const cuisine = typeof req.query.cuisine === 'string' ? req.query.cuisine : '';
      const mealType = typeof req.query.mealType === 'string' ? req.query.mealType : '';
      const preference = typeof req.query.preference === 'string' ? req.query.preference : '';
      const healthFilter = typeof req.query.healthFilter === 'string' ? req.query.healthFilter : '';
      const leftoverOnly = req.query.leftoverOnly === 'true';

      let recipes = getAllRecipes();

      if (search) {
        recipes = recipes.filter(
          (r) =>
            r.name_en.toLowerCase().includes(search) ||
            r.name_hi.toLowerCase().includes(search) ||
            r.cuisine.toLowerCase().includes(search) ||
            r.ingredients.some((i) => i.name.toLowerCase().includes(search) || i.name_hi.toLowerCase().includes(search))
        );
      }
      if (cuisine && cuisine !== 'all') {
        recipes = recipes.filter((r) => r.cuisine === cuisine);
      }
      if (mealType && mealType !== 'any') {
        recipes = recipes.filter((r) => r.meal_types.includes(mealType as MealSlot));
      }
      if (preference) {
        recipes = recipes.filter((r) => r.diet_tags.includes(preference as never));
      }
      if (healthFilter) {
        recipes = recipes.filter((r) => r.health_tags.includes(healthFilter as never));
      }
      if (leftoverOnly) {
        recipes = recipes.filter((r) => r.is_leftover_friendly);
      }

      res.json({ recipes });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load recipes', details: String(err) });
    }
  });

  // Get single recipe by ID
  app.get('/api/recipes/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid recipe ID' });
      return;
    }
    const recipe = getRecipeById(id);
    if (!recipe) {
      res.status(404).json({ error: 'Recipe not found' });
      return;
    }
    res.json({ recipe });
  });

  // Smart recommendation endpoint (Daily Assistant + Ingredient Finder + Filters)
  app.post('/api/recommendations', (req, res) => {
    try {
      const body = (req.body || {}) as RecommendationRequest;
      const allRecipes = getAllRecipes();
      const profile = getUserProfile();
      const recentHistory = getCookingHistory(8).map((h) => h.recipe_id);
      const result = recommendRecipes(allRecipes, body, profile, recentHistory);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: 'Failed to compute recommendations', details: String(err) });
    }
  });

  // One-click "Surprise Me" endpoint
  app.get('/api/surprise', (req, res) => {
    try {
      const mealType = (typeof req.query.mealType === 'string' ? req.query.mealType : 'any') as MealSlot | 'any';
      const allRecipes = getAllRecipes();
      const profile = getUserProfile();
      const recentHistory = getCookingHistory(5).map((h) => h.recipe_id);
      const result = recommendRecipes(
        allRecipes,
        {
          mealType,
          familySize: profile.family_size,
          preferences: profile.dietary_preferences,
          healthRequirements: profile.health_requirements,
          limit: 8
        },
        profile,
        recentHistory
      );

      const pool = result.recommendations;
      if (pool.length === 0) {
        res.json({ suggestion: null, noticeEn: result.relaxedNoticeEn, noticeHi: result.relaxedNoticeHi });
        return;
      }
      const pick = pool[Math.floor(Math.random() * Math.min(pool.length, 5))];
      res.json({ suggestion: pick });
    } catch (err) {
      res.status(500).json({ error: 'Failed to generate surprise meal', details: String(err) });
    }
  });

  // User profile routes
  app.get('/api/profile', (_req, res) => {
    res.json({ profile: getUserProfile() });
  });

  app.put('/api/profile', (req, res) => {
    try {
      const updated = updateUserProfile(req.body || {});
      res.json({ profile: updated });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update profile', details: String(err) });
    }
  });

  // Favourites routes
  app.get('/api/favourites', (_req, res) => {
    res.json({
      favouriteIds: getFavouriteIds(),
      recipes: getFavouriteRecipes()
    });
  });

  app.post('/api/favourites/:recipeId', (req, res) => {
    const recipeId = Number(req.params.recipeId);
    if (!Number.isFinite(recipeId)) {
      res.status(400).json({ error: 'Invalid recipe ID' });
      return;
    }
    addFavourite(recipeId);
    res.json({ favouriteIds: getFavouriteIds(), recipes: getFavouriteRecipes() });
  });

  app.delete('/api/favourites/:recipeId', (req, res) => {
    const recipeId = Number(req.params.recipeId);
    if (!Number.isFinite(recipeId)) {
      res.status(400).json({ error: 'Invalid recipe ID' });
      return;
    }
    removeFavourite(recipeId);
    res.json({ favouriteIds: getFavouriteIds(), recipes: getFavouriteRecipes() });
  });

  // Cooking history routes
  app.get('/api/history', (_req, res) => {
    res.json({ history: getCookingHistory(30) });
  });

  app.post('/api/history', (req, res) => {
    try {
      const { recipeId, mealSlot, servings, notes } = req.body || {};
      const idNum = Number(recipeId);
      if (!Number.isFinite(idNum)) {
        res.status(400).json({ error: 'recipeId is required' });
        return;
      }
      const entry = addCookingHistory(
        idNum,
        (mealSlot || 'lunch') as MealSlot,
        Number(servings) || 4,
        typeof notes === 'string' ? notes : ''
      );
      res.json({ entry, history: getCookingHistory(30) });
    } catch (err) {
      res.status(500).json({ error: 'Failed to log cooked meal', details: String(err) });
    }
  });

  // Weekly meal plan routes
  app.get('/api/weekly-plan', (_req, res) => {
    res.json({ plan: getWeeklyPlan() });
  });

  app.post('/api/weekly-plan/generate', (_req, res) => {
    try {
      const profile = getUserProfile();
      const allRecipes = getAllRecipes();
      const entries = generateBalancedWeeklyPlan(allRecipes, profile);
      const plan = replaceWeeklyPlan(entries);
      res.json({ plan });
    } catch (err) {
      res.status(500).json({ error: 'Failed to generate weekly plan', details: String(err) });
    }
  });

  app.put('/api/weekly-plan/slot', (req, res) => {
    try {
      const { dayOfWeek, mealSlot, recipeId, servings } = req.body || {};
      if (!dayOfWeek || !mealSlot || !Number.isFinite(Number(recipeId))) {
        res.status(400).json({ error: 'dayOfWeek, mealSlot, and recipeId are required' });
        return;
      }
      const plan = updateWeeklyPlanSlot(String(dayOfWeek), mealSlot as MealSlot, Number(recipeId), Number(servings) || 4);
      res.json({ plan });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update slot', details: String(err) });
    }
  });

  // Shopping list routes
  app.get('/api/shopping-list', (_req, res) => {
    res.json({ items: getShoppingList() });
  });

  app.post('/api/shopping-list', (req, res) => {
    try {
      const { ingredientName, quantityDisplay, category, sourceRecipeName } = req.body || {};
      if (!ingredientName || typeof ingredientName !== 'string') {
        res.status(400).json({ error: 'ingredientName is required' });
        return;
      }
      const item = addShoppingItem(
        ingredientName,
        typeof quantityDisplay === 'string' ? quantityDisplay : '1 pack',
        (category || 'Vegetables') as ShoppingListItem['category'],
        typeof sourceRecipeName === 'string' ? sourceRecipeName : 'Added Manually'
      );
      res.json({ item, items: getShoppingList() });
    } catch (err) {
      res.status(500).json({ error: 'Failed to add shopping item', details: String(err) });
    }
  });

  app.post('/api/shopping-list/from-recipe', (req, res) => {
    try {
      const { recipeId, servings, ingredientsOnly } = req.body || {};
      const recipe = getRecipeById(Number(recipeId));
      if (!recipe) {
        res.status(404).json({ error: 'Recipe not found' });
        return;
      }
      const scaled = scaleRecipeIngredients(recipe, Number(servings) || recipe.base_servings);
      const filterNames = Array.isArray(ingredientsOnly)
        ? new Set(ingredientsOnly.map((s: unknown) => String(s).toLowerCase()))
        : null;

      let addedCount = 0;
      for (const ing of scaled) {
        if (filterNames && !filterNames.has(ing.name.toLowerCase())) continue;
        if (!filterNames && ing.is_staple) continue;
        addShoppingItem(ing.name, ing.display_quantity, ing.category, recipe.name_en);
        addedCount += 1;
      }
      res.json({ addedCount, items: getShoppingList() });
    } catch (err) {
      res.status(500).json({ error: 'Failed to add ingredients to shopping list', details: String(err) });
    }
  });

  app.post('/api/shopping-list/from-weekly-plan', (_req, res) => {
    try {
      const plan = getWeeklyPlan();
      const aggregated = new Map<
        string,
        { name: string; totalQty: number; unit: string; category: ShoppingListItem['category'] }
      >();

      for (const slot of plan) {
        if (!slot.recipe) continue;
        const scaled = scaleRecipeIngredients(slot.recipe, slot.servings);
        for (const ing of scaled) {
          if (ing.is_staple) continue;
          const key = `${ing.name.toLowerCase()}__${ing.unit}`;
          const existing = aggregated.get(key);
          if (existing) {
            existing.totalQty += ing.scaled_quantity;
          } else {
            aggregated.set(key, {
              name: ing.name,
              totalQty: ing.scaled_quantity,
              unit: ing.unit,
              category: ing.category
            });
          }
        }
      }

      for (const entry of aggregated.values()) {
        addShoppingItem(entry.name, formatScaledQty(entry.totalQty, entry.unit), entry.category, 'Weekly Meal Plan');
      }

      res.json({ addedCount: aggregated.size, items: getShoppingList() });
    } catch (err) {
      res.status(500).json({ error: 'Failed to build weekly shopping list', details: String(err) });
    }
  });

  app.patch('/api/shopping-list/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid item ID' });
      return;
    }
    toggleShoppingItem(id, Boolean(req.body?.isPurchased));
    res.json({ items: getShoppingList() });
  });

  app.delete('/api/shopping-list/clear-purchased', (_req, res) => {
    clearPurchasedShoppingItems();
    res.json({ items: getShoppingList() });
  });

  app.delete('/api/shopping-list/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid item ID' });
      return;
    }
    deleteShoppingItem(id);
    res.json({ items: getShoppingList() });
  });

  // Frontend middleware / static serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Meal Planner server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
