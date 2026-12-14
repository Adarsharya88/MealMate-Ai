import type {
  CookingHistoryItem,
  MealSlot,
  Recipe,
  RecommendationRequest,
  RecommendationResponse,
  RecommendedRecipe,
  ShoppingListItem,
  UserProfile,
  WeeklyPlanSlot
} from './types.ts';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getRecipes: (params?: Record<string, string | boolean>) => {
    const qs = new URLSearchParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== '' && v !== undefined && v !== false) {
          qs.set(k, String(v));
        }
      }
    }
    const qStr = qs.toString();
    return requestJson<{ recipes: Recipe[] }>(`/api/recipes${qStr ? `?${qStr}` : ''}`);
  },

  getRecommendations: (body: RecommendationRequest) =>
    requestJson<RecommendationResponse>('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  getSurpriseMeal: (mealType: MealSlot | 'any' = 'any') =>
    requestJson<{ suggestion: RecommendedRecipe | null; noticeEn?: string; noticeHi?: string }>(
      `/api/surprise?mealType=${encodeURIComponent(mealType)}`
    ),

  getProfile: () => requestJson<{ profile: UserProfile }>('/api/profile'),

  updateProfile: (profile: Partial<UserProfile>) =>
    requestJson<{ profile: UserProfile }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile)
    }),

  getFavourites: () => requestJson<{ favouriteIds: number[]; recipes: Recipe[] }>('/api/favourites'),

  addFavourite: (recipeId: number) =>
    requestJson<{ favouriteIds: number[]; recipes: Recipe[] }>(`/api/favourites/${recipeId}`, {
      method: 'POST'
    }),

  removeFavourite: (recipeId: number) =>
    requestJson<{ favouriteIds: number[]; recipes: Recipe[] }>(`/api/favourites/${recipeId}`, {
      method: 'DELETE'
    }),

  getHistory: () => requestJson<{ history: CookingHistoryItem[] }>('/api/history'),

  logCookedMeal: (recipeId: number, mealSlot: MealSlot, servings: number, notes = '') =>
    requestJson<{ entry: CookingHistoryItem; history: CookingHistoryItem[] }>('/api/history', {
      method: 'POST',
      body: JSON.stringify({ recipeId, mealSlot, servings, notes })
    }),

  getWeeklyPlan: () => requestJson<{ plan: WeeklyPlanSlot[] }>('/api/weekly-plan'),

  generateWeeklyPlan: () =>
    requestJson<{ plan: WeeklyPlanSlot[] }>('/api/weekly-plan/generate', {
      method: 'POST'
    }),

  updateWeeklySlot: (dayOfWeek: string, mealSlot: MealSlot, recipeId: number, servings: number) =>
    requestJson<{ plan: WeeklyPlanSlot[] }>('/api/weekly-plan/slot', {
      method: 'PUT',
      body: JSON.stringify({ dayOfWeek, mealSlot, recipeId, servings })
    }),

  getShoppingList: () => requestJson<{ items: ShoppingListItem[] }>('/api/shopping-list'),

  addShoppingItem: (
    ingredientName: string,
    quantityDisplay: string,
    category: ShoppingListItem['category'],
    sourceRecipeName?: string
  ) =>
    requestJson<{ item: ShoppingListItem; items: ShoppingListItem[] }>('/api/shopping-list', {
      method: 'POST',
      body: JSON.stringify({ ingredientName, quantityDisplay, category, sourceRecipeName })
    }),

  addRecipeToShoppingList: (recipeId: number, servings: number, ingredientsOnly?: string[]) =>
    requestJson<{ addedCount: number; items: ShoppingListItem[] }>('/api/shopping-list/from-recipe', {
      method: 'POST',
      body: JSON.stringify({ recipeId, servings, ingredientsOnly })
    }),

  generateShoppingFromWeeklyPlan: () =>
    requestJson<{ addedCount: number; items: ShoppingListItem[] }>('/api/shopping-list/from-weekly-plan', {
      method: 'POST'
    }),

  toggleShoppingItem: (id: number, isPurchased: boolean) =>
    requestJson<{ items: ShoppingListItem[] }>(`/api/shopping-list/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPurchased })
    }),

  deleteShoppingItem: (id: number) =>
    requestJson<{ items: ShoppingListItem[] }>(`/api/shopping-list/${id}`, {
      method: 'DELETE'
    }),

  clearPurchasedShopping: () =>
    requestJson<{ items: ShoppingListItem[] }>('/api/shopping-list/clear-purchased', {
      method: 'DELETE'
    })
};
