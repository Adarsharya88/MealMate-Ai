import { ArrowRight, CalendarDays, ChefHat, ShoppingBasket, Shuffle, Utensils } from 'lucide-react';
import type {
  CookingHistoryItem,
  Language,
  MealSlot,
  Recipe,
  RecommendedRecipe,
  UserProfile,
  WeeklyPlanSlot
} from '../types.ts';
import { MEAL_SLOT_LABELS, UI_STRINGS } from '../i18n/translations.ts';
import { RecipeCard, RecipeImage } from '../components/RecipeCard.tsx';

export type AppRoute =
  | 'dashboard'
  | 'assistant'
  | 'ingredients'
  | 'preferences'
  | 'health'
  | 'weekly'
  | 'recipes'
  | 'shopping'
  | 'favourites'
  | 'profile';

interface HomeDashboardProps {
  lang: Language;
  profile: UserProfile;
  recipes: Recipe[];
  weeklyPlan: WeeklyPlanSlot[];
  history: CookingHistoryItem[];
  favouriteIds: number[];
  pendingShoppingCount: number;
  surprisePick: RecommendedRecipe | null;
  onTriggerSurprise: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onToggleFavourite: (recipeId: number) => void;
}

export function HomeDashboard({
  lang,
  profile,
  recipes,
  weeklyPlan,
  history,
  favouriteIds,
  pendingShoppingCount,
  surprisePick,
  onTriggerSurprise,
  onNavigate,
  onOpenRecipe,
  onToggleFavourite
}: HomeDashboardProps) {
  const t = UI_STRINGS[lang];

  const todayName = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date());
  const todayPlan = weeklyPlan.filter((slot) => slot.day_of_week === todayName);

  // Pick a daily inspiration dish not in the top 2 history items
  const recentIds = new Set(history.slice(0, 2).map((h) => h.recipe_id));
  const dailyInspiration =
    recipes.find((r) => !recentIds.has(r.id) && r.is_vegetarian === profile.dietary_preferences.includes('vegetarian')) ??
    recipes[0];

  const quickRecipes = recipes.filter((r) => r.total_time <= 25).slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Editorial Hero Split */}
      <section className="bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 lg:p-10 flex flex-col justify-between space-y-6">
          <div>
            <p className="text-xs font-medium text-[#15803D] mb-2">
              {lang === 'hi'
                ? `नमस्ते, ${profile.name} · ${profile.family_size} सदस्यों का परिवार`
                : `Welcome back, ${profile.name} · Family of ${profile.family_size}`}
            </p>
            <h1 className="text-3xl lg:text-4xl font-semibold text-[#1F241F] leading-tight mb-3">
              {t.heroQuestion}
            </h1>
            <p className="text-base text-[#545D54] max-w-xl leading-relaxed">{t.heroSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <ChefHat className="w-4 h-4" />
              <span>{t.dailyAssistantCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTriggerSurprise}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#15803D] bg-[#EDF7F0] hover:bg-[#DEF0E3] border border-[#C6E2CD] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-4 h-4" />
              <span>{t.surpriseMe}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ingredients')}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#1F241F] bg-[#FCFBF7] hover:bg-[#F3EDE1] border border-[#E6DFD3] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <span>{lang === 'hi' ? 'सामग्री से खोजें' : 'Use Kitchen Ingredients'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[240px] bg-[#F5F1E8]">
          <RecipeImage
            src="/src/assets/images/hero_indian_thali_1797269839258.jpg"
            alt="Homemade Indian family thali"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Surprise Me Output Banner (shown when clicked) */}
      {surprisePick && (
        <section className="bg-[#FFF8F3] border border-[#F3D5C3] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-[#E6DFD3]">
              <RecipeImage
                src={surprisePick.recipe.image_url}
                alt={lang === 'hi' ? surprisePick.recipe.name_hi : surprisePick.recipe.name_en}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#C2410C] mb-1">
                {lang === 'hi' ? 'आज का सरप्राइज़ सुझाव' : "Today's One-Click Suggestion"}
              </p>
              <h2 className="text-xl font-semibold text-[#1F241F]">
                {lang === 'hi' ? surprisePick.recipe.name_hi : surprisePick.recipe.name_en}
              </h2>
              <p className="text-sm text-[#545D54] mt-0.5 tabular-nums">
                {surprisePick.recipe.cuisine} · {surprisePick.recipe.total_time} {t.mins} · ₹{surprisePick.scaled_cost_inr} ({surprisePick.requested_servings} {t.servings})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onTriggerSurprise}
              className="px-4 py-2 text-sm font-medium text-[#1F241F] bg-white border border-[#E6DFD3] hover:bg-[#F5F1E8] rounded-lg transition-colors whitespace-nowrap"
            >
              {lang === 'hi' ? 'दूसरा दिखाएं' : 'Try Another'}
            </button>
            <button
              type="button"
              onClick={() => onOpenRecipe(surprisePick.recipe)}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors whitespace-nowrap"
            >
              {t.viewRecipe}
            </button>
          </div>
        </section>
      )}

      {/* 4-column Family Kitchen Overview Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <button
          type="button"
          onClick={() => onNavigate('weekly')}
          className="bg-white border border-[#E6DFD3] rounded-xl p-5 text-left hover:border-[#C2410C] transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#545D54] mb-1">
            <span>{lang === 'hi' ? 'आज के प्लान किए भोजन' : "Today's Planned Meals"}</span>
            <CalendarDays className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="text-2xl font-semibold text-[#1F241F]">{todayPlan.length || 4}</div>
          <div className="text-xs text-[#545D54] mt-1">{todayName}</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('shopping')}
          className="bg-white border border-[#E6DFD3] rounded-xl p-5 text-left hover:border-[#C2410C] transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#545D54] mb-1">
            <span>{lang === 'hi' ? 'खरीदारी के लिए बाकी' : 'Items to Buy'}</span>
            <ShoppingBasket className="w-4 h-4 text-[#C2410C]" />
          </div>
          <div className="text-2xl font-semibold text-[#1F241F]">{pendingShoppingCount}</div>
          <div className="text-xs text-[#545D54] mt-1">
            {lang === 'hi' ? 'स्मार्ट शॉपिंग लिस्ट' : 'In shopping list'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('favourites')}
          className="bg-white border border-[#E6DFD3] rounded-xl p-5 text-left hover:border-[#C2410C] transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#545D54] mb-1">
            <span>{lang === 'hi' ? 'पसंदीदा रेसिपी' : 'Saved Favourites'}</span>
            <Utensils className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="text-2xl font-semibold text-[#1F241F]">{favouriteIds.length}</div>
          <div className="text-xs text-[#545D54] mt-1">
            {lang === 'hi' ? 'परिवार के पसंदीदा व्यंजन' : 'Family collection'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="bg-white border border-[#E6DFD3] rounded-xl p-5 text-left hover:border-[#C2410C] transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#545D54] mb-1">
            <span>{lang === 'hi' ? 'दैनिक बजट' : 'Daily Food Budget'}</span>
            <span className="font-mono-nums text-xs text-[#15803D]">INR</span>
          </div>
          <div className="text-2xl font-semibold text-[#1F241F]">₹{profile.daily_budget_inr}</div>
          <div className="text-xs text-[#545D54] mt-1">
            {profile.family_size} {t.servings}
          </div>
        </button>
      </section>

      {/* Today's Menu & Daily Meal Inspiration Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E6DFD3] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-[#1F241F]">
              {lang === 'hi' ? `आज का मेन्यू (${todayName})` : `Today's Kitchen Schedule (${todayName})`}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('weekly')}
              className="text-xs font-semibold text-[#C2410C] hover:underline whitespace-nowrap"
            >
              {lang === 'hi' ? 'पूरा सप्ताह देखें' : 'Edit Weekly Plan'}
            </button>
          </div>

          <div className="divide-y divide-[#F0EAE0]">
            {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealSlot[]).map((slot) => {
              const entry = todayPlan.find((p) => p.meal_slot === slot);
              const rec = entry?.recipe;
              return (
                <div key={slot} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-[#545D54]">{MEAL_SLOT_LABELS[slot][lang]}</div>
                    <div className="text-base font-semibold text-[#1F241F] mt-0.5">
                      {rec ? (lang === 'hi' ? rec.name_hi : rec.name_en) : lang === 'hi' ? 'तय नहीं हुआ' : 'Not assigned yet'}
                    </div>
                    {rec && (
                      <div className="text-xs text-[#545D54] tabular-nums">
                        {rec.cuisine} · {rec.total_time} {t.mins}
                      </div>
                    )}
                  </div>
                  {rec && (
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(rec)}
                      className="px-3 py-1.5 text-xs font-medium text-[#1F241F] bg-[#FCFBF7] border border-[#E6DFD3] hover:bg-[#F2ECE0] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.viewRecipe}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Meal Inspiration */}
        {dailyInspiration && (
          <div className="lg:col-span-5 bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-[4/3] bg-[#F5F1E8]">
                <RecipeImage
                  src={dailyInspiration.image_url}
                  alt={lang === 'hi' ? dailyInspiration.name_hi : dailyInspiration.name_en}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold text-[#15803D] mb-1">
                  {lang === 'hi' ? 'आज की विशेष प्रेरणा' : 'Daily Meal Inspiration'}
                </p>
                <h2 className="text-xl font-semibold text-[#1F241F] mb-2">
                  {lang === 'hi' ? dailyInspiration.name_hi : dailyInspiration.name_en}
                </h2>
                <p className="text-sm text-[#545D54] mb-3">
                  {lang === 'hi' ? dailyInspiration.description_hi : dailyInspiration.description_en}
                </p>
              </div>
            </div>
            <div className="px-6 pb-6">
              <button
                type="button"
                onClick={() => onOpenRecipe(dailyInspiration)}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
              >
                {t.viewRecipe}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Quick Under-25-Minute Meals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#1F241F]">
              {lang === 'hi' ? '25 मिनट से कम में तैयार व्यंजन' : 'Quick Homemade Meals Under 25 Minutes'}
            </h2>
            <p className="text-sm text-[#545D54]">
              {lang === 'hi'
                ? 'सुबह की भागदौड़ या व्यस्त शाम के लिए आसान विकल्प'
                : 'Dependable options for busy school mornings and weeknights'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('recipes')}
            className="text-sm font-semibold text-[#C2410C] hover:underline whitespace-nowrap shrink-0"
          >
            {lang === 'hi' ? 'सभी रेसिपी देखें' : 'Browse All 24'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickRecipes.map((r) => (
            <RecipeCard
              key={r.id}
              recipe={r}
              lang={lang}
              servings={profile.family_size}
              isFavourite={favouriteIds.includes(r.id)}
              onToggleFavourite={onToggleFavourite}
              onOpenDetail={onOpenRecipe}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
