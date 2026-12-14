import { useState } from 'react';
import { ChefHat, Loader2, Sparkles } from 'lucide-react';
import type {
  FoodPreference,
  Language,
  MealSlot,
  Recipe,
  RecipeIngredient,
  RecommendationResponse,
  UserProfile
} from '../types.ts';
import {
  COMMON_PANTRY_INGREDIENTS,
  MEAL_SLOT_LABELS,
  PREFERENCE_LABELS
} from '../i18n/translations.ts';
import { api } from '../api.ts';
import { RecipeCard } from '../components/RecipeCard.tsx';
import { VoiceIngredientButton } from '../components/VoiceIngredientInput.tsx';

interface DailyAssistantPageProps {
  lang: Language;
  profile: UserProfile;
  favouriteIds: number[];
  onToggleFavourite: (id: number) => void;
  onOpenRecipe: (r: Recipe) => void;
  onAddMissingToShopping: (r: Recipe, missing: RecipeIngredient[]) => void;
}

const STYLE_OPTIONS: FoodPreference[] = [
  'homemade',
  'healthy',
  'quick',
  'vegetarian',
  'non_vegetarian',
  'high_protein',
  'budget_friendly',
  'kids_friendly',
  'weight_loss',
  'traditional'
];

export function DailyAssistantPage({
  lang,
  profile,
  favouriteIds,
  onToggleFavourite,
  onOpenRecipe,
  onAddMissingToShopping
}: DailyAssistantPageProps) {
  const [mealType, setMealType] = useState<MealSlot>('lunch');
  const [maxTime, setMaxTime] = useState<number>(30);
  const [familySize, setFamilySize] = useState<number>(profile.family_size || 4);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(['Onion', 'Tomato', 'Dal']);
  const [customIng, setCustomIng] = useState('');
  const [selectedStyles, setSelectedStyles] = useState<FoodPreference[]>(
    profile.dietary_preferences.length > 0 ? profile.dietary_preferences : ['homemade']
  );

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResponse | null>(null);

  const toggleIngredient = (item: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const toggleStyle = (pref: FoodPreference) => {
    setSelectedStyles((prev) => {
      if (prev.includes(pref)) return prev.filter((p) => p !== pref);
      // Keep veg and non-veg mutually exclusive for clarity
      if (pref === 'vegetarian') return [...prev.filter((p) => p !== 'non_vegetarian'), pref];
      if (pref === 'non_vegetarian') return [...prev.filter((p) => p !== 'vegetarian'), pref];
      return [...prev, pref];
    });
  };

  const addCustomIngredients = (items: string[]) => {
    const cleaned = items.map((s) => s.trim()).filter(Boolean);
    setSelectedIngredients((prev) => {
      const set = new Set(prev.map((x) => x.toLowerCase()));
      const merged = [...prev];
      for (const c of cleaned) {
        if (!set.has(c.toLowerCase())) {
          merged.push(c);
          set.add(c.toLowerCase());
        }
      }
      return merged;
    });
  };

  const handleGetSuggestions = async () => {
    setLoading(true);
    try {
      const res = await api.getRecommendations({
        mealType,
        maxTimeMinutes: maxTime,
        familySize,
        availableIngredients: selectedIngredients,
        preferences: selectedStyles,
        healthRequirements: profile.health_requirements,
        maxBudgetInr: profile.daily_budget_inr,
        limit: 5
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-[#1F241F]">
          {lang === 'hi' ? 'माँ का दैनिक कुकिंग सहायक' : "Mother's Daily Cooking Assistant"}
        </h1>
        <p className="text-[#545D54] mt-1">
          {lang === 'hi'
            ? 'बस 5 आसान सवालों के जवाब दें और परिवार के लिए 3 से 5 बेहतरीन सुझाव पाएं।'
            : 'Answer 5 quick questions below and get 3–5 tailored homemade meal suggestions.'}
        </p>
      </div>

      <section className="bg-white border border-[#E6DFD3] rounded-2xl p-6 lg:p-8 space-y-6">
        {/* Q1 & Q2 & Q3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-[#1F241F] mb-2">
              {lang === 'hi' ? '1. आप कौन सा भोजन बना रही हैं?' : '1. Which meal are you planning?'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealSlot[]).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setMealType(slot)}
                  className={`px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors text-left ${
                    mealType === slot
                      ? 'bg-[#C2410C] text-white border-[#C2410C]'
                      : 'bg-[#FCFBF7] text-[#1F241F] border-[#E6DFD3] hover:bg-[#F3EDE1]'
                  }`}
                >
                  {MEAL_SLOT_LABELS[slot][lang]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1F241F] mb-2">
              {lang === 'hi' ? '2. आपके पास कितना समय है?' : '2. How much time do you have?'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { val: 15, label: lang === 'hi' ? '15 मिनट' : '15 mins' },
                { val: 25, label: lang === 'hi' ? '25 मिनट' : '25 mins' },
                { val: 35, label: lang === 'hi' ? '35 मिनट' : '35 mins' },
                { val: 60, label: lang === 'hi' ? '45+ मिनट' : '45+ mins' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setMaxTime(opt.val)}
                  className={`px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors tabular-nums ${
                    maxTime === opt.val
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-[#FCFBF7] text-[#1F241F] border-[#E6DFD3] hover:bg-[#F3EDE1]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="assistant-family-size" className="block text-sm font-semibold text-[#1F241F] mb-2">
              {lang === 'hi' ? '3. कितने सदस्य खाएंगे?' : '3. How many family members?'}
            </label>
            <div className="flex items-center gap-3 bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl p-3">
              <input
                id="assistant-family-size"
                type="range"
                min={1}
                max={12}
                value={familySize}
                onChange={(e) => setFamilySize(Number(e.target.value))}
                className="w-full accent-[#C2410C]"
              />
              <span className="font-mono-nums text-lg font-semibold text-[#1F241F] w-12 text-right">
                {familySize}
              </span>
            </div>
            <p className="text-xs text-[#545D54] mt-1.5">
              {lang === 'hi'
                ? 'मात्रा और खर्च परिवार के अनुसार तय होगा'
                : 'Quantities & cost scale automatically for your family'}
            </p>
          </div>
        </div>

        {/* Q4: Available ingredients */}
        <div className="pt-4 border-t border-[#F0EAE0]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <label className="text-sm font-semibold text-[#1F241F]">
              {lang === 'hi' ? '4. रसोई में कौन सी सामग्री उपलब्ध है?' : '4. What ingredients are available?'}
            </label>
            <VoiceIngredientButton lang={lang} onTranscript={addCustomIngredients} />
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {COMMON_PANTRY_INGREDIENTS.map((item) => {
              const active = selectedIngredients.includes(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleIngredient(item.key)}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    active
                      ? 'bg-[#15803D] text-white border-[#15803D] font-medium'
                      : 'bg-[#FCFBF7] text-[#1F241F] border-[#E6DFD3] hover:bg-[#F2ECE0]'
                  }`}
                >
                  {lang === 'hi' ? item.hi : item.en}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={customIng}
              onChange={(e) => setCustomIng(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customIng.trim()) {
                  e.preventDefault();
                  addCustomIngredients(customIng.split(','));
                  setCustomIng('');
                }
              }}
              placeholder={lang === 'hi' ? 'अन्य सामग्री लिखें (जैसे लौकी, मटर)' : 'Add another ingredient (e.g. Lauki, Rajma)'}
              className="flex-1 text-sm bg-white border border-[#E6DFD3] rounded-lg px-3 py-2 text-[#1F241F]"
            />
            <button
              type="button"
              onClick={() => {
                if (customIng.trim()) {
                  addCustomIngredients(customIng.split(','));
                  setCustomIng('');
                }
              }}
              className="px-4 py-2 text-sm font-medium text-[#1F241F] bg-[#F5F1E8] hover:bg-[#EAE2D2] rounded-lg border border-[#E6DFD3]"
            >
              {lang === 'hi' ? 'जोड़ें' : 'Add'}
            </button>
          </div>
        </div>

        {/* Q5: Food style today */}
        <div className="pt-4 border-t border-[#F0EAE0]">
          <label className="block text-sm font-semibold text-[#1F241F] mb-3">
            {lang === 'hi' ? '5. आज परिवार किस तरह का खाना चाहता है?' : '5. What type of food does the family want today?'}
          </label>
          <div className="flex flex-wrap gap-2">
            {STYLE_OPTIONS.map((pref) => {
              const active = selectedStyles.includes(pref);
              return (
                <button
                  key={pref}
                  type="button"
                  onClick={() => toggleStyle(pref)}
                  className={`px-3.5 py-2 text-sm rounded-lg border transition-colors ${
                    active
                      ? 'bg-[#C2410C] text-white border-[#C2410C] font-medium'
                      : 'bg-[#FCFBF7] text-[#1F241F] border-[#E6DFD3] hover:bg-[#F2ECE0]'
                  }`}
                >
                  {PREFERENCE_LABELS[pref][lang]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#F0EAE0] flex items-center justify-between flex-wrap gap-4">
          <p className="text-xs text-[#545D54]">
            {lang === 'hi'
              ? `प्रोफ़ाइल के स्वास्थ्य फ़िल्टर भी लागू होंगे (${profile.health_requirements.length})`
              : `Your saved health filters (${profile.health_requirements.length}) are automatically respected`}
          </p>
          <button
            type="button"
            onClick={handleGetSuggestions}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 rounded-xl transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChefHat className="w-4 h-4" />}
            <span>{lang === 'hi' ? 'आज के भोजन के सुझाव दिखाएं' : 'Show Today’s Meal Suggestions'}</span>
          </button>
        </div>
      </section>

      {/* Suggestions Output */}
      {result && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-[#1F241F] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C2410C]" />
              <span>
                {lang === 'hi'
                  ? `आपके परिवार के लिए ${result.recommendations.length} सुझाव`
                  : `${result.recommendations.length} Recommended Meals for Today`}
              </span>
            </h2>
          </div>

          {(result.relaxedNoticeEn || result.conflictSummaryEn) && (
            <div className="bg-[#FFF8F3] border border-[#F3D5C3] rounded-xl p-4 text-sm text-[#7C2D12]">
              {lang === 'hi' ? result.relaxedNoticeHi || result.conflictSummaryHi : result.relaxedNoticeEn || result.conflictSummaryEn}
            </div>
          )}

          {result.recommendations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {result.recommendations.map((rec) => (
                <RecipeCard
                  key={rec.recipe.id}
                  recipe={rec.recipe}
                  lang={lang}
                  servings={rec.requested_servings}
                  scaledCost={rec.scaled_cost_inr}
                  matchedIngredients={rec.matched_ingredients}
                  missingIngredients={rec.missing_ingredients}
                  matchReasons={lang === 'hi' ? rec.match_reasons_hi : rec.match_reasons_en}
                  isFavourite={favouriteIds.includes(rec.recipe.id)}
                  onToggleFavourite={onToggleFavourite}
                  onOpenDetail={onOpenRecipe}
                  onAddMissing={onAddMissingToShopping}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#E6DFD3] rounded-xl p-8 text-center text-[#545D54]">
              {lang === 'hi'
                ? 'कोई मेल खाती रेसिपी नहीं मिली। कृपया कुछ फ़िल्टर कम करें।'
                : 'No matching recipes found under those strict restrictions. Try removing one conflicting filter.'}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
