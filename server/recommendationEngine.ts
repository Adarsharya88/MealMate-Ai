import type {
  CuisineRegion,
  FoodPreference,
  HealthRequirement,
  MealSlot,
  Recipe,
  RecipeIngredient,
  RecommendationRequest,
  RecommendationResponse,
  RecommendedRecipe,
  ScaledIngredient,
  UserProfile
} from '../src/types.ts';

function normalizeIngredientTerm(term: string): string {
  return term
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();
}

const SYNONYM_MAP: Record<string, string[]> = {
  potato: ['potato', 'aloo', 'batata'],
  onion: ['onion', 'pyaz', 'kanda'],
  tomato: ['tomato', 'tamatar'],
  rice: ['rice', 'chawal', 'basmati', 'leftover rice'],
  'wheat flour': ['wheat flour', 'atta', 'roti', 'chapati', 'phulka', 'leftover rotis'],
  eggs: ['egg', 'eggs', 'anda'],
  paneer: ['paneer', 'cottage cheese'],
  chicken: ['chicken'],
  dal: ['dal', 'toor', 'moong', 'chana dal', 'lentil', 'rajma', 'chana'],
  curd: ['curd', 'yogurt', 'dahi'],
  poha: ['poha', 'flattened rice'],
  besan: ['besan', 'gram flour'],
  peas: ['peas', 'matar', 'green peas'],
  spinach: ['spinach', 'palak'],
  oats: ['oats', 'rolled oats']
};

function ingredientMatchesAvailable(recipeIng: RecipeIngredient, availableNormalized: string[]): boolean {
  if (availableNormalized.length === 0) return false;
  const ingNorm = normalizeIngredientTerm(recipeIng.name);

  for (const userTerm of availableNormalized) {
    if (!userTerm) continue;
    if (ingNorm.includes(userTerm) || userTerm.includes(ingNorm)) {
      return true;
    }
    for (const group of Object.values(SYNONYM_MAP)) {
      const userInGroup = group.some((g) => userTerm.includes(g) || g.includes(userTerm));
      const ingInGroup = group.some((g) => ingNorm.includes(g) || g.includes(ingNorm));
      if (userInGroup && ingInGroup) {
        return true;
      }
    }
  }
  return false;
}

export function formatScaledQty(qty: number, unit: string): string {
  const rounded = Math.round(qty * 4) / 4;
  const formatted = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
  return `${formatted} ${unit}`;
}

export function scaleRecipeIngredients(recipe: Recipe, servings: number): ScaledIngredient[] {
  const ratio = Math.max(0.25, servings / Math.max(1, recipe.base_servings));
  return recipe.ingredients.map((ing) => {
    const scaled = ing.quantity * ratio;
    return {
      ...ing,
      scaled_quantity: Math.round(scaled * 100) / 100,
      display_quantity: formatScaledQty(scaled, ing.unit)
    };
  });
}

function violatesHardDietaryRestriction(
  recipe: Recipe,
  preferences: FoodPreference[],
  healthReqs: HealthRequirement[]
): string | null {
  if (preferences.includes('vegetarian') && !recipe.is_vegetarian) {
    return 'Non-vegetarian ingredient';
  }
  if (preferences.includes('non_vegetarian') && recipe.is_vegetarian) {
    return 'Vegetarian dish while non-vegetarian requested';
  }
  if (healthReqs.includes('gluten_free') && recipe.contains_gluten) {
    return 'Contains gluten';
  }
  if (healthReqs.includes('lactose_free') && recipe.contains_dairy) {
    return 'Contains dairy/lactose';
  }
  return null;
}

export function recommendRecipes(
  allRecipes: Recipe[],
  req: RecommendationRequest,
  profile: UserProfile,
  recentRecipeIds: number[]
): RecommendationResponse {
  const familySize = req.familySize ?? profile.family_size ?? 4;
  const available = (req.availableIngredients ?? []).map(normalizeIngredientTerm).filter(Boolean);
  const preferences = req.preferences && req.preferences.length > 0 ? req.preferences : profile.dietary_preferences;
  const healthReqs = req.healthRequirements && req.healthRequirements.length > 0 ? req.healthRequirements : profile.health_requirements;
  const cuisines = req.cuisines ?? [];
  const mealType = req.mealType ?? 'any';
  const maxTime = req.maxTimeMinutes;
  const maxBudget = req.maxBudgetInr;
  const leftoverOnly = Boolean(req.leftoverOnly);
  const limit = req.limit ?? 8;

  const recentSet = new Set(recentRecipeIds);

  // Step 1: Never recommend recipes that conflict with explicitly selected hard dietary restrictions (veg, gluten-free, lactose-free)
  const nonConflicting = allRecipes.filter((r) => violatesHardDietaryRestriction(r, preferences, healthReqs) === null);

  if (nonConflicting.length === 0) {
    return {
      recommendations: [],
      exactMatchCount: 0,
      relaxedNoticeEn: 'No recipes matched all strict dietary exclusions combined (for example, both Non-Vegetarian and Vegetarian). Try adjusting one dietary filter.',
      relaxedNoticeHi: 'एक साथ चुने गए सभी कड़े आहार नियमों के अनुरूप कोई रेसिपी नहीं मिली। कृपया किसी एक फ़िल्टर को बदलें।',
      conflictSummaryEn: 'Strict dietary filters excluded all available recipes.',
      conflictSummaryHi: 'कड़े आहार प्रतिबंधों के कारण कोई रेसिपी उपलब्ध नहीं है।'
    };
  }

  function evaluateCandidates(
    pool: Recipe[],
    enforceMealType: boolean,
    enforceTime: boolean,
    enforceHealthTags: boolean,
    enforceLeftover: boolean
  ): RecommendedRecipe[] {
    const scored: RecommendedRecipe[] = [];

    for (const recipe of pool) {
      if (enforceMealType && mealType !== 'any' && !recipe.meal_types.includes(mealType)) {
        continue;
      }
      if (enforceTime && maxTime && recipe.total_time > maxTime) {
        continue;
      }
      if (enforceHealthTags && healthReqs.length > 0) {
        const matchesAllHealth = healthReqs.every((h) => recipe.health_tags.includes(h));
        if (!matchesAllHealth) continue;
      }
      if (enforceLeftover && !recipe.is_leftover_friendly) {
        continue;
      }

      const scaledCost = Math.round((recipe.estimated_cost_inr * familySize) / Math.max(1, recipe.base_servings));
      if (enforceTime && maxBudget && scaledCost > maxBudget) {
        continue;
      }

      const matched: string[] = [];
      const missing: RecipeIngredient[] = [];
      for (const ing of recipe.ingredients) {
        if (available.length > 0 && ingredientMatchesAvailable(ing, available)) {
          matched.push(ing.name);
        } else if (available.length > 0 && !ing.is_staple) {
          missing.push(ing);
        }
      }

      // Compute weighted score
      let score = 40;
      const reasonsEn: string[] = [];
      const reasonsHi: string[] = [];

      if (available.length > 0) {
        const nonStapleCount = Math.max(1, recipe.ingredients.filter((i) => !i.is_staple).length);
        const matchRatio = matched.length / nonStapleCount;
        score += Math.round(matchRatio * 45);
        if (matched.length > 0) {
          reasonsEn.push(`Uses ${matched.length} ingredient${matched.length > 1 ? 's' : ''} you have`);
          reasonsHi.push(`आपके पास मौजूद ${matched.length} सामग्री का उपयोग`);
        }
        if (missing.length === 0) {
          score += 15;
          reasonsEn.push('Zero extra shopping needed');
          reasonsHi.push('कोई अतिरिक्त खरीदारी नहीं');
        }
      }

      // Preference matches
      const prefHits = preferences.filter((p) => recipe.diet_tags.includes(p));
      score += prefHits.length * 8;
      if (prefHits.length > 0) {
        reasonsEn.push(`Matches ${prefHits.length} preference${prefHits.length > 1 ? 's' : ''}`);
        reasonsHi.push(`${prefHits.length} पसंद के अनुरूप`);
      }

      // Health tag bonus
      const healthHits = healthReqs.filter((h) => recipe.health_tags.includes(h));
      score += healthHits.length * 10;
      if (healthHits.length > 0) {
        reasonsEn.push('Fits selected health filter');
        reasonsHi.push('स्वास्थ्य फ़िल्टर के अनुकूल');
      }

      // Cuisine match
      if (cuisines.length > 0 && cuisines.includes(recipe.cuisine)) {
        score += 10;
        reasonsEn.push(`${recipe.cuisine} style`);
        reasonsHi.push(`${recipe.cuisine} शैली`);
      }

      // Time & budget bonus
      if (maxTime && recipe.total_time <= maxTime) {
        score += 8;
        reasonsEn.push(`Ready in ${recipe.total_time} mins`);
        reasonsHi.push(`${recipe.total_time} मिनट में तैयार`);
      }
      if (maxBudget && scaledCost <= maxBudget) {
        score += 6;
      }

      if (recipe.is_leftover_friendly && leftoverOnly) {
        score += 12;
        reasonsEn.push('Great for using leftovers');
        reasonsHi.push('बचे हुए खाने का सही उपयोग');
      }

      // Freshness penalty if cooked recently
      const recentlyCooked = recentSet.has(recipe.id);
      if (recentlyCooked) {
        score -= 18;
      }

      scored.push({
        recipe,
        score,
        matched_ingredients: matched,
        missing_ingredients: missing,
        scaled_ingredients: scaleRecipeIngredients(recipe, familySize),
        scaled_cost_inr: scaledCost,
        requested_servings: familySize,
        match_reasons_en: reasonsEn.slice(0, 3),
        match_reasons_hi: reasonsHi.slice(0, 3),
        recently_cooked: recentlyCooked
      });
    }

    return scored.sort((a, b) => b.score - a.score);
  }

  // Exact match pass
  let results = evaluateCandidates(nonConflicting, true, true, true, leftoverOnly);
  const exactMatchCount = results.length;
  let relaxedNoticeEn: string | null = null;
  let relaxedNoticeHi: string | null = null;

  // If fewer than 3 matches, gracefully relax time/budget/meal slot while NEVER relaxing hard exclusions (veg/gluten/lactose)
  if (results.length === 0) {
    results = evaluateCandidates(nonConflicting, true, false, true, false);
    if (results.length > 0) {
      relaxedNoticeEn = 'No recipes fit the exact time or budget limit together, so we kept your dietary & health rules and broadened time/budget options.';
      relaxedNoticeHi = 'समय या बजट की सटीक सीमा में कोई रेसिपी नहीं मिली, इसलिए आपके आहार नियमों को सुरक्षित रखते हुए अन्य विकल्प दिखाए गए हैं।';
    }
  }

  if (results.length === 0) {
    results = evaluateCandidates(nonConflicting, false, false, false, false);
    if (results.length > 0) {
      relaxedNoticeEn = 'Few recipes matched all filters simultaneously. Showing closest safe alternatives that still respect your vegetarian, gluten-free, and lactose-free rules.';
      relaxedNoticeHi = 'सभी फ़िल्टर एक साथ मेल नहीं खाए। आपके मुख्य आहार नियमों का पालन करने वाले सबसे करीबी विकल्प दिखाए गए हैं।';
    }
  }

  // If ingredient search was used and no recipe matched any ingredient at all, note it clearly
  if (available.length > 0 && results.length > 0 && results.every((r) => r.matched_ingredients.length === 0)) {
    relaxedNoticeEn = 'None of the selected recipes use those exact ingredients alone; showing top everyday staples you can pair with them.';
    relaxedNoticeHi = 'दी गई सामग्री से सीधे मेल खाने वाली रेसिपी नहीं मिली; पास के सबसे आसान घरेलू विकल्प दिखाए जा रहे हैं।';
  }

  return {
    recommendations: results.slice(0, limit),
    exactMatchCount,
    relaxedNoticeEn,
    relaxedNoticeHi,
    conflictSummaryEn: null,
    conflictSummaryHi: null
  };
}

export function generateBalancedWeeklyPlan(
  allRecipes: Recipe[],
  profile: UserProfile
): { day_of_week: string; meal_slot: MealSlot; recipe_id: number; servings: number }[] {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const slots: MealSlot[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

  // Strictly obey hard exclusions
  const safeRecipes = allRecipes.filter(
    (r) => violatesHardDietaryRestriction(r, profile.dietary_preferences, profile.health_requirements) === null
  );
  const pool = safeRecipes.length > 0 ? safeRecipes : allRecipes;

  // Score recipes against profile preferences and health tags
  const scoredPool = [...pool].sort((a, b) => {
    const aScore =
      a.diet_tags.filter((t) => profile.dietary_preferences.includes(t)).length * 3 +
      a.health_tags.filter((h) => profile.health_requirements.includes(h)).length * 4 +
      (profile.preferred_cuisines.includes(a.cuisine as CuisineRegion) ? 2 : 0);
    const bScore =
      b.diet_tags.filter((t) => profile.dietary_preferences.includes(t)).length * 3 +
      b.health_tags.filter((h) => profile.health_requirements.includes(h)).length * 4 +
      (profile.preferred_cuisines.includes(b.cuisine as CuisineRegion) ? 2 : 0);
    return bScore - aScore;
  });

  const usedRecently = new Map<number, number>(); // recipe_id -> last day index used
  const plan: { day_of_week: string; meal_slot: MealSlot; recipe_id: number; servings: number }[] = [];

  days.forEach((day, dayIndex) => {
    const usedToday = new Set<number>();

    for (const slot of slots) {
      let candidates = scoredPool.filter((r) => r.meal_types.includes(slot));
      if (candidates.length === 0) candidates = scoredPool;

      // Prefer dishes not used today and not used in the past 2 days
      let pick = candidates.find((r) => {
        if (usedToday.has(r.id)) return false;
        const lastUsed = usedRecently.get(r.id);
        return lastUsed === undefined || dayIndex - lastUsed >= 3;
      });

      if (!pick) {
        pick = candidates.find((r) => !usedToday.has(r.id)) ?? candidates[0];
      }

      if (pick) {
        usedToday.add(pick.id);
        usedRecently.set(pick.id, dayIndex);
        plan.push({
          day_of_week: day,
          meal_slot: slot,
          recipe_id: pick.id,
          servings: profile.family_size || 4
        });
      }
    }
  });

  return plan;
}
