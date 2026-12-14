import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import type {
  CuisineRegion,
  FoodPreference,
  HealthRequirement,
  Language,
  MealSlot,
  Recipe,
  UserProfile
} from '../types.ts';
import {
  CUISINE_LIST,
  HEALTH_LABELS,
  MEAL_SLOT_LABELS,
  PREFERENCE_LABELS
} from '../i18n/translations.ts';
import { RecipeCard } from '../components/RecipeCard.tsx';

interface AllRecipesPageProps {
  lang: Language;
  recipes: Recipe[];
  familySize: number;
  favouriteIds: number[];
  onToggleFavourite: (id: number) => void;
  onOpenRecipe: (r: Recipe) => void;
}

export function AllRecipesPage({
  lang,
  recipes,
  familySize,
  favouriteIds,
  onToggleFavourite,
  onOpenRecipe
}: AllRecipesPageProps) {
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState<string>('all');
  const [mealSlot, setMealSlot] = useState<MealSlot | 'any'>('any');

  const filtered = recipes.filter((r) => {
    if (cuisine !== 'all' && r.cuisine !== cuisine) return false;
    if (mealSlot !== 'any' && !r.meal_types.includes(mealSlot)) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        r.name_en.toLowerCase().includes(q) ||
        r.name_hi.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q) || i.name_hi.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#1F241F]">
          {lang === 'hi' ? 'सभी भारतीय घरेलू रेसिपी' : 'All Homemade Indian Recipes'}
        </h1>
        <p className="text-[#545D54] mt-1">
          {lang === 'hi'
            ? 'नाश्ते से लेकर रात के खाने तक 24 प्रामाणिक और आसान व्यंजन।'
            : 'Browse 24 tested Indian home recipes across North, South, Gujarati, Punjabi, and Maharashtrian kitchens.'}
        </p>
      </div>

      <div className="bg-white border border-[#E6DFD3] rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#545D54] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'hi' ? 'रेसिपी या सामग्री खोजें...' : 'Search by dish or ingredient...'}
            className="w-full pl-10 pr-4 py-2 text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl text-[#1F241F]"
          />
        </div>

        <select
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
          aria-label="Filter by cuisine"
          className="text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3 py-2 text-[#1F241F]"
        >
          <option value="all">{lang === 'hi' ? 'सभी क्षेत्रीय व्यंजन' : 'All Cuisines'}</option>
          {CUISINE_LIST.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={mealSlot}
          onChange={(e) => setMealSlot(e.target.value as MealSlot | 'any')}
          aria-label="Filter by meal time"
          className="text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3 py-2 text-[#1F241F]"
        >
          <option value="any">{lang === 'hi' ? 'सभी समय' : 'All Meals'}</option>
          {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealSlot[]).map((slot) => (
            <option key={slot} value={slot}>
              {MEAL_SLOT_LABELS[slot][lang]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((r) => (
          <RecipeCard
            key={r.id}
            recipe={r}
            lang={lang}
            servings={familySize}
            isFavourite={favouriteIds.includes(r.id)}
            onToggleFavourite={onToggleFavourite}
            onOpenDetail={onOpenRecipe}
          />
        ))}
      </div>
    </div>
  );
}

interface UserProfilePageProps {
  lang: Language;
  profile: UserProfile;
  onSaveProfile: (updated: Partial<UserProfile>) => Promise<void>;
}

export function UserProfilePage({ lang, profile, onSaveProfile }: UserProfilePageProps) {
  const [name, setName] = useState(profile.name);
  const [familySize, setFamilySize] = useState(profile.family_size);
  const [budget, setBudget] = useState(profile.daily_budget_inr);
  const [preferredLang, setPreferredLang] = useState<Language>(profile.preferred_language);
  const [prefs, setPrefs] = useState<FoodPreference[]>(profile.dietary_preferences);
  const [health, setHealth] = useState<HealthRequirement[]>(profile.health_requirements);
  const [cuisines, setCuisines] = useState<CuisineRegion[]>(profile.preferred_cuisines);
  const [saved, setSaved] = useState(false);

  const togglePref = (p: FoodPreference) => {
    setPrefs((prev) => {
      if (prev.includes(p)) return prev.filter((x) => x !== p);
      if (p === 'vegetarian') return [...prev.filter((x) => x !== 'non_vegetarian'), p];
      if (p === 'non_vegetarian') return [...prev.filter((x) => x !== 'vegetarian'), p];
      return [...prev, p];
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile({
      name: name.trim() || 'Family Kitchen',
      family_size: familySize,
      daily_budget_inr: budget,
      preferred_language: preferredLang,
      dietary_preferences: prefs,
      health_requirements: health,
      preferred_cuisines: cuisines
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-semibold text-[#1F241F]">
          {lang === 'hi' ? 'परिवार और रसोई प्रोफ़ाइल' : 'Family & Kitchen Profile'}
        </h1>
        <p className="text-[#545D54] mt-1">
          {lang === 'hi'
            ? 'आपके परिवार के सदस्य, बजट और पसंद की जानकारी हर सुझाव को सही बनाती है।'
            : 'Saved preferences customize recipe portions, costs, weekly plans, and health safety filters.'}
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-semibold text-[#1F241F] mb-1.5">
              {lang === 'hi' ? 'नाम / रसोई का नाम' : 'Name / Family Kitchen'}
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3.5 py-2.5 text-[#1F241F]"
            />
          </div>

          <div>
            <label htmlFor="profile-lang" className="block text-sm font-semibold text-[#1F241F] mb-1.5">
              {lang === 'hi' ? 'पसंदीदा भाषा' : 'Preferred Language'}
            </label>
            <select
              id="profile-lang"
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as Language)}
              className="w-full text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3.5 py-2.5 text-[#1F241F]"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>

          <div>
            <label htmlFor="profile-size" className="block text-sm font-semibold text-[#1F241F] mb-1.5">
              {lang === 'hi' ? 'परिवार के सदस्य' : 'Family Members'}
            </label>
            <input
              id="profile-size"
              type="number"
              min={1}
              max={15}
              value={familySize}
              onChange={(e) => setFamilySize(Math.max(1, Number(e.target.value)))}
              className="w-full font-mono-nums text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3.5 py-2.5 text-[#1F241F]"
            />
          </div>

          <div>
            <label htmlFor="profile-budget" className="block text-sm font-semibold text-[#1F241F] mb-1.5">
              {lang === 'hi' ? 'दैनिक भोजन बजट (₹)' : 'Daily Food Budget (₹ INR)'}
            </label>
            <input
              id="profile-budget"
              type="number"
              min={50}
              step={25}
              value={budget}
              onChange={(e) => setBudget(Math.max(50, Number(e.target.value)))}
              className="w-full font-mono-nums text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3.5 py-2.5 text-[#1F241F]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#F0EAE0]">
          <div className="text-sm font-semibold text-[#1F241F] mb-2.5">
            {lang === 'hi' ? 'मुख्य भोजन पसंद' : 'Standing Food Preferences'}
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(PREFERENCE_LABELS) as FoodPreference[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => togglePref(p)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  prefs.includes(p)
                    ? 'bg-[#C2410C] text-white border-[#C2410C]'
                    : 'bg-[#FCFBF7] text-[#1F241F] border-[#E6DFD3]'
                }`}
              >
                {PREFERENCE_LABELS[p][lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#F0EAE0]">
          <div className="text-sm font-semibold text-[#1F241F] mb-2.5">
            {lang === 'hi' ? 'स्वास्थ्य आहार फ़िल्टर' : 'Health Dietary Requirements'}
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(HEALTH_LABELS) as HealthRequirement[]).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() =>
                  setHealth((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]))
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  health.includes(h)
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-[#FCFBF7] text-[#1F241F] border-[#E6DFD3]'
                }`}
              >
                {HEALTH_LABELS[h][lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#F0EAE0]">
          <div className="text-sm font-semibold text-[#1F241F] mb-2.5">
            {lang === 'hi' ? 'पसंदीदा क्षेत्रीय व्यंजन' : 'Preferred Indian Cuisines'}
          </div>
          <div className="flex flex-wrap gap-2">
            {CUISINE_LIST.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() =>
                  setCuisines((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  cuisines.includes(c)
                    ? 'bg-[#1F241F] text-white border-[#1F241F]'
                    : 'bg-[#FCFBF7] text-[#1F241F] border-[#E6DFD3]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#F0EAE0] flex items-center justify-end gap-3">
          {saved && (
            <span className="text-sm font-medium text-[#15803D] flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              {lang === 'hi' ? 'प्रोफ़ाइल सहेजी गई' : 'Profile saved'}
            </span>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-xl transition-colors"
          >
            {lang === 'hi' ? 'बदलाव सहेजें' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
