import { useEffect, useState } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import type {
  CuisineRegion,
  FoodPreference,
  HealthRequirement,
  Language,
  Recipe,
  RecommendationResponse,
  UserProfile
} from '../types.ts';
import {
  CUISINE_LIST,
  HEALTH_LABELS,
  PREFERENCE_LABELS,
  UI_STRINGS
} from '../i18n/translations.ts';
import { api } from '../api.ts';
import { RecipeCard } from '../components/RecipeCard.tsx';

interface PreferencesPageProps {
  mode: 'preferences' | 'health';
  lang: Language;
  profile: UserProfile;
  favouriteIds: number[];
  onToggleFavourite: (id: number) => void;
  onOpenRecipe: (r: Recipe) => void;
  onSaveProfileFilters: (
    preferences: FoodPreference[],
    health: HealthRequirement[],
    cuisines: CuisineRegion[]
  ) => Promise<void>;
}

const ALL_PREFERENCES = Object.keys(PREFERENCE_LABELS) as FoodPreference[];
const ALL_HEALTH = Object.keys(HEALTH_LABELS) as HealthRequirement[];

export function PreferencesAndHealthPage({
  mode,
  lang,
  profile,
  favouriteIds,
  onToggleFavourite,
  onOpenRecipe,
  onSaveProfileFilters
}: PreferencesPageProps) {
  const t = UI_STRINGS[lang];
  const [selectedPrefs, setSelectedPrefs] = useState<FoodPreference[]>(profile.dietary_preferences);
  const [selectedHealth, setSelectedHealth] = useState<HealthRequirement[]>(profile.health_requirements);
  const [selectedCuisines, setSelectedCuisines] = useState<CuisineRegion[]>(profile.preferred_cuisines);
  const [savedNotice, setSavedNotice] = useState(false);
  const [response, setResponse] = useState<RecommendationResponse | null>(null);

  useEffect(() => {
    setSelectedPrefs(profile.dietary_preferences);
    setSelectedHealth(profile.health_requirements);
    setSelectedCuisines(profile.preferred_cuisines);
  }, [profile]);

  useEffect(() => {
    const load = async () => {
      const res = await api.getRecommendations({
        familySize: profile.family_size,
        preferences: mode === 'preferences' ? selectedPrefs : profile.dietary_preferences,
        healthRequirements: mode === 'health' ? selectedHealth : profile.health_requirements,
        cuisines: mode === 'preferences' ? selectedCuisines : [],
        limit: 12
      });
      setResponse(res);
    };
    load();
  }, [mode, selectedPrefs, selectedHealth, selectedCuisines, profile.family_size]);

  const togglePref = (pref: FoodPreference) => {
    setSelectedPrefs((prev) => {
      if (prev.includes(pref)) return prev.filter((p) => p !== pref);
      if (pref === 'vegetarian') return [...prev.filter((p) => p !== 'non_vegetarian'), pref];
      if (pref === 'non_vegetarian') return [...prev.filter((p) => p !== 'vegetarian'), pref];
      return [...prev, pref];
    });
  };

  const toggleHealth = (h: HealthRequirement) => {
    setSelectedHealth((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]));
  };

  const toggleCuisine = (c: CuisineRegion) => {
    setSelectedCuisines((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const handleSaveDefaults = async () => {
    await onSaveProfileFilters(selectedPrefs, selectedHealth, selectedCuisines);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#1F241F]">
            {mode === 'preferences'
              ? lang === 'hi'
                ? 'अपने परिवार की भोजन पसंद चुनें'
                : 'Choose Your Food Preferences'
              : lang === 'hi'
              ? 'स्वास्थ्य-आधारित भोजन सुझाव'
              : 'Health-Based Meal Suggestions'}
          </h1>
          <p className="text-[#545D54] mt-1">
            {mode === 'preferences'
              ? lang === 'hi'
                ? 'पसंद और क्षेत्रीय भारतीय व्यंजन चुनें ताकि सुझाव आपके घर के स्वाद से मेल खाएं।'
                : 'Select eating styles and Indian regional cuisines to tailor daily recommendations.'
              : lang === 'hi'
              ? 'परिवार के सदस्यों की विशेष आहार आवश्यकताओं के अनुसार घरेलू रेसिपी फ़िल्टर करें।'
              : 'Filter everyday home recipes by nutritional focus and ingredient exclusions.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveDefaults}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          {savedNotice && <Check className="w-4 h-4" />}
          <span>
            {savedNotice
              ? lang === 'hi'
                ? 'पसंद सहेजी गई'
                : 'Saved to Family Profile'
              : lang === 'hi'
              ? 'प्रोफ़ाइल में सहेजें'
              : 'Save as Family Default'}
          </span>
        </button>
      </div>

      {mode === 'health' && (
        <div className="bg-[#FFF8F3] border border-[#F3D5C3] rounded-2xl p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-semibold text-[#7C2D12]">{t.medicalDisclaimerTitle}</h2>
            <p className="text-sm text-[#7C2D12] mt-1 leading-relaxed">{t.medicalDisclaimerBody}</p>
          </div>
        </div>
      )}

      {mode === 'preferences' ? (
        <section className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-[#1F241F] mb-3">
              {lang === 'hi' ? 'भोजन की श्रेणियाँ' : 'Meal Styles & Preferences'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ALL_PREFERENCES.map((pref) => {
                const active = selectedPrefs.includes(pref);
                const info = PREFERENCE_LABELS[pref];
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => togglePref(pref)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-[#FFF4ED] border-[#C2410C]'
                        : 'bg-[#FCFBF7] border-[#E6DFD3] hover:bg-[#F3EDE1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#1F241F]">{info[lang]}</span>
                      {active && <Check className="w-4 h-4 text-[#C2410C]" />}
                    </div>
                    <p className="text-xs text-[#545D54] mt-1">{lang === 'hi' ? info.descHi : info.descEn}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-5 border-t border-[#F0EAE0]">
            <h2 className="text-lg font-semibold text-[#1F241F] mb-3">
              {lang === 'hi' ? 'क्षेत्रीय भारतीय व्यंजन' : 'Regional Indian Cuisines'}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {CUISINE_LIST.map((c) => {
                const active = selectedCuisines.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCuisine(c)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#15803D] text-white border-[#15803D]'
                        : 'bg-[#FCFBF7] text-[#1F241F] border-[#E6DFD3] hover:bg-[#F2ECE0]'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-white border border-[#E6DFD3] rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-[#1F241F] mb-3">
            {lang === 'hi' ? 'स्वास्थ्य आहार फ़िल्टर चुनें' : 'Select Dietary Health Filters'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ALL_HEALTH.map((h) => {
              const active = selectedHealth.includes(h);
              const info = HEALTH_LABELS[h];
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => toggleHealth(h)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-[#EDF7F0] border-[#15803D]'
                      : 'bg-[#FCFBF7] border-[#E6DFD3] hover:bg-[#F3EDE1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#1F241F]">{info[lang]}</span>
                    {active && <Check className="w-4 h-4 text-[#15803D]" />}
                  </div>
                  <p className="text-xs text-[#545D54] mt-1">{lang === 'hi' ? info.descHi : info.descEn}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {response?.relaxedNoticeEn && (
        <div className="bg-[#FFF8F3] border border-[#F3D5C3] rounded-xl p-4 text-sm text-[#7C2D12]">
          {lang === 'hi' ? response.relaxedNoticeHi : response.relaxedNoticeEn}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#1F241F]">
          {lang === 'hi'
            ? `चयन के अनुसार ${response?.recommendations.length ?? 0} रेसिपी`
            : `${response?.recommendations.length ?? 0} Recipes Matching Selection`}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(response?.recommendations ?? []).map((rec) => (
            <RecipeCard
              key={rec.recipe.id}
              recipe={rec.recipe}
              lang={lang}
              servings={rec.requested_servings}
              scaledCost={rec.scaled_cost_inr}
              matchReasons={lang === 'hi' ? rec.match_reasons_hi : rec.match_reasons_en}
              isFavourite={favouriteIds.includes(rec.recipe.id)}
              onToggleFavourite={onToggleFavourite}
              onOpenDetail={onOpenRecipe}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
