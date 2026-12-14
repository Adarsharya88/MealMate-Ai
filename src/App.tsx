import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  ChefHat,
  Heart,
  HeartPulse,
  Home,
  Menu,
  Search,
  ShoppingBasket,
  Shuffle,
  SlidersHorizontal,
  User,
  X
} from 'lucide-react';
import type {
  CookingHistoryItem,
  CuisineRegion,
  FoodPreference,
  HealthRequirement,
  Language,
  MealSlot,
  Recipe,
  RecipeIngredient,
  RecommendedRecipe,
  ShoppingListItem,
  UserProfile,
  WeeklyPlanSlot
} from './types.ts';
import { UI_STRINGS } from './i18n/translations.ts';
import { api } from './api.ts';
import { RecipeDetailView } from './components/RecipeDetailView.tsx';
import { HomeDashboard, type AppRoute } from './pages/HomeDashboard.tsx';
import { DailyAssistantPage } from './pages/DailyAssistantPage.tsx';
import { IngredientFinderPage } from './pages/IngredientFinderPage.tsx';
import { PreferencesAndHealthPage } from './pages/PreferencesAndHealthPage.tsx';
import { WeeklyPlannerPage } from './pages/WeeklyPlannerPage.tsx';
import { ShoppingListPage } from './pages/ShoppingListPage.tsx';
import { FavouritesAndHistoryPage } from './pages/FavouritesAndHistoryPage.tsx';
import { AllRecipesPage, UserProfilePage } from './pages/ProfileAndAllRecipesPage.tsx';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton.tsx';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    id: 1,
    name: 'Sunita Sharma',
    family_size: 4,
    daily_budget_inr: 450,
    preferred_language: 'en',
    dietary_preferences: ['homemade', 'vegetarian', 'healthy'],
    health_requirements: [],
    preferred_cuisines: ['North Indian', 'South Indian', 'Gujarati'],
    updated_at: ''
  });
  const [lang, setLang] = useState<Language>('en');
  const [favouriteIds, setFavouriteIds] = useState<number[]>([]);
  const [favouriteRecipes, setFavouriteRecipes] = useState<Recipe[]>([]);
  const [history, setHistory] = useState<CookingHistoryItem[]>([]);
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlanSlot[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [surprisePick, setSurprisePick] = useState<RecommendedRecipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [recRes, profRes, favRes, histRes, planRes, shopRes] = await Promise.all([
          api.getRecipes(),
          api.getProfile(),
          api.getFavourites(),
          api.getHistory(),
          api.getWeeklyPlan(),
          api.getShoppingList()
        ]);
        setRecipes(recRes.recipes);
        setProfile(profRes.profile);
        setLang(profRes.profile.preferred_language || 'en');
        setFavouriteIds(favRes.favouriteIds);
        setFavouriteRecipes(favRes.recipes);
        setHistory(histRes.history);
        setWeeklyPlan(planRes.plan);
        setShoppingList(shopRes.items);
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, []);

  const t = UI_STRINGS[lang];

  const handleNavigate = (nextRoute: AppRoute) => {
    setSelectedRecipe(null);
    setRoute(nextRoute);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLanguage = async (nextLang: Language) => {
    setLang(nextLang);
    const res = await api.updateProfile({ preferred_language: nextLang });
    setProfile(res.profile);
  };

  const handleTriggerSurprise = async () => {
    const res = await api.getSurpriseMeal('any');
    if (res.suggestion) {
      setSurprisePick(res.suggestion);
      if (route !== 'dashboard' || selectedRecipe) {
        setSelectedRecipe(res.suggestion.recipe);
      }
    } else {
      showToast(lang === 'hi' ? res.noticeHi || 'कोई सुझाव नहीं मिला' : res.noticeEn || 'No matching meal found');
    }
  };

  const handleToggleFavourite = async (recipeId: number) => {
    const exists = favouriteIds.includes(recipeId);
    const res = exists ? await api.removeFavourite(recipeId) : await api.addFavourite(recipeId);
    setFavouriteIds(res.favouriteIds);
    setFavouriteRecipes(res.recipes);
    showToast(
      exists
        ? lang === 'hi'
          ? 'पसंदीदा से हटाया गया'
          : 'Removed from favourites'
        : lang === 'hi'
        ? 'पसंदीदा में सहेजा गया'
        : 'Saved to favourites'
    );
  };

  const handleAddMissingToShopping = async (recipe: Recipe, missing: RecipeIngredient[]) => {
    const names = missing.map((m) => m.name);
    const res = await api.addRecipeToShoppingList(recipe.id, profile.family_size, names);
    setShoppingList(res.items);
    showToast(
      lang === 'hi'
        ? `${res.addedCount} कम सामग्री शॉपिंग लिस्ट में जोड़ी गई`
        : `Added ${res.addedCount} missing ingredients to Shopping List`
    );
  };

  const handleAddAllToShopping = async (recipe: Recipe, servings: number) => {
    const res = await api.addRecipeToShoppingList(recipe.id, servings);
    setShoppingList(res.items);
    showToast(
      lang === 'hi'
        ? `${res.addedCount} सामग्री शॉपिंग लिस्ट में जोड़ी गई`
        : `Added ${res.addedCount} ingredients to Shopping List`
    );
  };

  const handleMarkCooked = async (recipe: Recipe, mealSlot: MealSlot, servings: number) => {
    const res = await api.logCookedMeal(recipe.id, mealSlot, servings);
    setHistory(res.history);
    showToast(
      lang === 'hi'
        ? 'आज का भोजन इतिहास में दर्ज किया गया'
        : 'Logged to previously prepared meals'
    );
  };

  const handleSaveProfileFilters = async (
    dietary_preferences: FoodPreference[],
    health_requirements: HealthRequirement[],
    preferred_cuisines: CuisineRegion[]
  ) => {
    const res = await api.updateProfile({
      dietary_preferences,
      health_requirements,
      preferred_cuisines
    });
    setProfile(res.profile);
    showToast(lang === 'hi' ? 'प्रोफ़ाइल प्राथमिकताएं सहेजी गईं' : 'Family preferences saved');
  };

  const handleSaveProfile = async (updated: Partial<UserProfile>) => {
    const res = await api.updateProfile(updated);
    setProfile(res.profile);
    if (updated.preferred_language) {
      setLang(updated.preferred_language);
    }
  };

  const navItems: { id: AppRoute; label: string; icon: typeof Home }[] = [
    { id: 'dashboard', label: t.navDashboard, icon: Home },
    { id: 'assistant', label: t.navAssistant, icon: ChefHat },
    { id: 'ingredients', label: t.navIngredients, icon: Search },
    { id: 'preferences', label: t.navPreferences, icon: SlidersHorizontal },
    { id: 'health', label: t.navHealth, icon: HeartPulse },
    { id: 'weekly', label: t.navWeekly, icon: CalendarDays },
    { id: 'recipes', label: t.navRecipes, icon: BookOpen },
    { id: 'shopping', label: t.navShopping, icon: ShoppingBasket },
    { id: 'favourites', label: t.navFavourites, icon: Heart },
    { id: 'profile', label: t.navProfile, icon: User }
  ];

  const activeNavLabel = selectedRecipe
    ? lang === 'hi'
      ? selectedRecipe.name_hi
      : selectedRecipe.name_en
    : navItems.find((n) => n.id === route)?.label ?? t.navDashboard;

  const pendingShoppingCount = shoppingList.filter((i) => !i.is_purchased).length;

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#1F241F] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E6DFD3] justify-between">
        <div className="p-5 overflow-y-auto">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="font-display text-2xl font-bold text-[#1F241F] tracking-tight whitespace-nowrap mb-6 block text-left"
          >
            {t.brand}
          </button>

          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = !selectedRecipe && route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm rounded-xl transition-colors text-left ${
                    active
                      ? 'bg-[#FFF4ED] text-[#C2410C] font-semibold'
                      : 'text-[#545D54] hover:text-[#1F241F] hover:bg-[#F5F1E8] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'shopping' && pendingShoppingCount > 0 && (
                    <span className="font-mono-nums text-xs font-semibold text-[#C2410C] shrink-0">
                      {pendingShoppingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Language Toggle & Install App in Sidebar Footer */}
        <div className="p-5 border-t border-[#E6DFD3] space-y-3">
          <PWAInstallButton lang={lang} compact />
          <div className="text-xs font-medium text-[#545D54]">
            {lang === 'hi' ? 'भाषा चुनें' : 'Language'}
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F1E8] rounded-lg">
            <button
              type="button"
              onClick={() => handleToggleLanguage('en')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                lang === 'en' ? 'bg-white text-[#1F241F] shadow-xs' : 'text-[#545D54]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleToggleLanguage('hi')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                lang === 'hi' ? 'bg-white text-[#1F241F] shadow-xs' : 'text-[#545D54]'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full border-r border-[#E6DFD3] p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-display text-2xl font-bold text-[#1F241F]">{t.brand}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-[#545D54] hover:bg-[#F5F1E8]"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = !selectedRecipe && route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm rounded-xl text-left ${
                        active
                          ? 'bg-[#FFF4ED] text-[#C2410C] font-semibold'
                          : 'text-[#545D54] hover:bg-[#F5F1E8] font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'shopping' && pendingShoppingCount > 0 && (
                        <span className="font-mono-nums text-xs font-semibold text-[#C2410C]">
                          {pendingShoppingCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#E6DFD3] space-y-3">
              <PWAInstallButton lang={lang} compact />
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F1E8] rounded-lg">
                <button
                  type="button"
                  onClick={() => handleToggleLanguage('en')}
                  className={`py-2 text-xs font-semibold rounded-md ${
                    lang === 'en' ? 'bg-white text-[#1F241F]' : 'text-[#545D54]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleLanguage('hi')}
                  className={`py-2 text-xs font-semibold rounded-md ${
                    lang === 'hi' ? 'bg-white text-[#1F241F]' : 'text-[#545D54]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Clean Single-Row Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-b border-[#E6DFD3] px-4 lg:px-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#1F241F] hover:bg-[#F5F1E8] rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-[#1F241F] truncate">{activeNavLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleTriggerSurprise}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{t.surpriseMe}</span>
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {loading ? (
            <div className="space-y-4">
              <div className="h-56 bg-[#F3EDE1] rounded-2xl animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="h-64 bg-[#F3EDE1] rounded-xl animate-pulse" />
                <div className="h-64 bg-[#F3EDE1] rounded-xl animate-pulse" />
                <div className="h-64 bg-[#F3EDE1] rounded-xl animate-pulse" />
              </div>
            </div>
          ) : selectedRecipe ? (
            <RecipeDetailView
              recipe={selectedRecipe}
              lang={lang}
              defaultServings={profile.family_size}
              isFavourite={favouriteIds.includes(selectedRecipe.id)}
              onBack={() => setSelectedRecipe(null)}
              onToggleFavourite={handleToggleFavourite}
              onAddIngredientsToShopping={handleAddAllToShopping}
              onMarkCooked={handleMarkCooked}
            />
          ) : (
            <>
              {route === 'dashboard' && (
                <HomeDashboard
                  lang={lang}
                  profile={profile}
                  recipes={recipes}
                  weeklyPlan={weeklyPlan}
                  history={history}
                  favouriteIds={favouriteIds}
                  pendingShoppingCount={pendingShoppingCount}
                  surprisePick={surprisePick}
                  onTriggerSurprise={handleTriggerSurprise}
                  onNavigate={handleNavigate}
                  onOpenRecipe={(r) => setSelectedRecipe(r)}
                  onToggleFavourite={handleToggleFavourite}
                />
              )}

              {route === 'assistant' && (
                <DailyAssistantPage
                  lang={lang}
                  profile={profile}
                  favouriteIds={favouriteIds}
                  onToggleFavourite={handleToggleFavourite}
                  onOpenRecipe={(r) => setSelectedRecipe(r)}
                  onAddMissingToShopping={handleAddMissingToShopping}
                />
              )}

              {route === 'ingredients' && (
                <IngredientFinderPage
                  lang={lang}
                  profile={profile}
                  favouriteIds={favouriteIds}
                  onToggleFavourite={handleToggleFavourite}
                  onOpenRecipe={(r) => setSelectedRecipe(r)}
                  onAddMissingToShopping={handleAddMissingToShopping}
                />
              )}

              {(route === 'preferences' || route === 'health') && (
                <PreferencesAndHealthPage
                  mode={route}
                  lang={lang}
                  profile={profile}
                  favouriteIds={favouriteIds}
                  onToggleFavourite={handleToggleFavourite}
                  onOpenRecipe={(r) => setSelectedRecipe(r)}
                  onSaveProfileFilters={handleSaveProfileFilters}
                />
              )}

              {route === 'weekly' && (
                <WeeklyPlannerPage
                  lang={lang}
                  profile={profile}
                  weeklyPlan={weeklyPlan}
                  recipes={recipes}
                  onGenerateWeek={async () => {
                    const res = await api.generateWeeklyPlan();
                    setWeeklyPlan(res.plan);
                    showToast(
                      lang === 'hi'
                        ? 'नया 7-दिवसीय संतुलित प्लान तैयार है'
                        : 'Generated a fresh 7-day meal plan'
                    );
                  }}
                  onUpdateSlot={async (day, slot, recipeId) => {
                    const res = await api.updateWeeklySlot(day, slot, recipeId, profile.family_size);
                    setWeeklyPlan(res.plan);
                  }}
                  onGenerateWeeklyShopping={async () => {
                    const res = await api.generateShoppingFromWeeklyPlan();
                    setShoppingList(res.items);
                    return res.addedCount;
                  }}
                  onOpenRecipe={(r) => setSelectedRecipe(r)}
                />
              )}

              {route === 'recipes' && (
                <AllRecipesPage
                  lang={lang}
                  recipes={recipes}
                  familySize={profile.family_size}
                  favouriteIds={favouriteIds}
                  onToggleFavourite={handleToggleFavourite}
                  onOpenRecipe={(r) => setSelectedRecipe(r)}
                />
              )}

              {route === 'shopping' && (
                <ShoppingListPage
                  lang={lang}
                  items={shoppingList}
                  onAddManual={async (name, qty, category) => {
                    const res = await api.addShoppingItem(name, qty, category);
                    setShoppingList(res.items);
                  }}
                  onToggleItem={async (id, purchased) => {
                    const res = await api.toggleShoppingItem(id, purchased);
                    setShoppingList(res.items);
                  }}
                  onDeleteItem={async (id) => {
                    const res = await api.deleteShoppingItem(id);
                    setShoppingList(res.items);
                  }}
                  onClearPurchased={async () => {
                    const res = await api.clearPurchasedShopping();
                    setShoppingList(res.items);
                  }}
                />
              )}

              {route === 'favourites' && (
                <FavouritesAndHistoryPage
                  lang={lang}
                  favourites={favouriteRecipes}
                  favouriteIds={favouriteIds}
                  history={history}
                  familySize={profile.family_size}
                  onToggleFavourite={handleToggleFavourite}
                  onOpenRecipe={(r) => setSelectedRecipe(r)}
                />
              )}

              {route === 'profile' && (
                <UserProfilePage lang={lang} profile={profile} onSaveProfile={handleSaveProfile} />
              )}
            </>
          )}
        </main>

        <footer className="border-t border-[#E6DFD3] px-6 py-4 text-xs text-[#545D54] flex flex-wrap items-center justify-between gap-2">
          <span>
            {t.brand} · {t.tagline}
          </span>
          <span>
            {lang === 'hi'
              ? 'केवल घरेलू भोजन योजना के लिए — चिकित्सीय सलाह नहीं'
              : 'Home cooking guidance only · Not medical advice'}
          </span>
        </footer>
      </div>

      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#1F241F] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg"
        >
          {toast}
        </div>
      )}

      <OfflineIndicator lang={lang} />
    </div>
  );
}
