import { useEffect, useState } from 'react';
import { Plus, Recycle, Search, X } from 'lucide-react';
import type {
  Language,
  Recipe,
  RecipeIngredient,
  RecommendationResponse,
  UserProfile
} from '../types.ts';
import { COMMON_PANTRY_INGREDIENTS } from '../i18n/translations.ts';
import { api } from '../api.ts';
import { RecipeCard } from '../components/RecipeCard.tsx';
import { VoiceIngredientButton } from '../components/VoiceIngredientInput.tsx';

interface IngredientFinderPageProps {
  lang: Language;
  profile: UserProfile;
  favouriteIds: number[];
  onToggleFavourite: (id: number) => void;
  onOpenRecipe: (r: Recipe) => void;
  onAddMissingToShopping: (r: Recipe, missing: RecipeIngredient[]) => void;
}

export function IngredientFinderPage({
  lang,
  profile,
  favouriteIds,
  onToggleFavourite,
  onOpenRecipe,
  onAddMissingToShopping
}: IngredientFinderPageProps) {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    'Potato',
    'Onion',
    'Tomato'
  ]);
  const [inputValue, setInputValue] = useState('');
  const [leftoverOnly, setLeftoverOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<RecommendationResponse | null>(null);

  const runSearch = async (ingredients: string[], leftover: boolean) => {
    setLoading(true);
    try {
      const res = await api.getRecommendations({
        availableIngredients: ingredients,
        familySize: profile.family_size,
        preferences: profile.dietary_preferences,
        healthRequirements: profile.health_requirements,
        leftoverOnly: leftover,
        limit: 12
      });
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(selectedIngredients, leftoverOnly);
  }, [selectedIngredients, leftoverOnly, profile.family_size]);

  const toggleIngredient = (name: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const addIngredients = (list: string[]) => {
    const cleaned = list.map((s) => s.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    setSelectedIngredients((prev) => {
      const lower = new Set(prev.map((x) => x.toLowerCase()));
      const next = [...prev];
      for (const c of cleaned) {
        if (!lower.has(c.toLowerCase())) {
          next.push(c);
          lower.add(c.toLowerCase());
        }
      }
      return next;
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#1F241F]">
            {lang === 'hi' ? 'इन सामग्रियों से क्या बना सकते हैं?' : 'What Can I Cook With These Ingredients?'}
          </h1>
          <p className="text-[#545D54] mt-1">
            {lang === 'hi'
              ? 'अपनी रसोई में मौजूद सब्जियां, दाल या अनाज चुनें — हम तैयार व कम सामग्री वाली रेसिपी दिखाएंगे।'
              : 'Select what is in your pantry right now to see matching recipes and missing ingredients.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLeftoverOnly((v) => !v)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
            leftoverOnly
              ? 'bg-[#15803D] text-white border-[#15803D]'
              : 'bg-white text-[#1F241F] border-[#E6DFD3] hover:bg-[#F5F1E8]'
          }`}
        >
          <Recycle className="w-4 h-4" />
          <span>{lang === 'hi' ? 'बचे हुए खाने से रेसिपी (Leftovers)' : 'Leftover Rescue Mode'}</span>
        </button>
      </div>

      {/* Pantry Input & Chips */}
      <section className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#545D54] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputValue.trim()) {
                  e.preventDefault();
                  addIngredients(inputValue.split(','));
                  setInputValue('');
                }
              }}
              placeholder={
                lang === 'hi'
                  ? 'सामग्री लिखें जैसे आलू, प्याज, चावल, पनीर...'
                  : 'Type ingredients separated by commas (e.g. Potato, Paneer, Rice)'
              }
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl text-[#1F241F]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              if (inputValue.trim()) {
                addIngredients(inputValue.split(','));
                setInputValue('');
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
          </button>

          <VoiceIngredientButton lang={lang} onTranscript={addIngredients} />
        </div>

        {/* Selected basket */}
        {selectedIngredients.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-semibold text-[#545D54]">
              {lang === 'hi' ? 'चयनित सामग्री:' : 'Selected:'}
            </span>
            {selectedIngredients.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleIngredient(item)}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#EDF7F0] text-[#15803D] border border-[#C6E2CD] rounded-lg hover:bg-[#DEF0E3]"
              >
                <span>{item}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedIngredients([])}
              className="text-xs text-[#C2410C] hover:underline ml-1"
            >
              {lang === 'hi' ? 'सभी हटाएं' : 'Clear all'}
            </button>
          </div>
        )}

        {/* Quick-tap staples */}
        <div className="pt-4 border-t border-[#F0EAE0]">
          <p className="text-xs font-medium text-[#545D54] mb-2.5">
            {lang === 'hi' ? 'सामान्य रसोई सामग्री चुनें:' : 'Tap common kitchen ingredients:'}
          </p>
          <div className="flex flex-wrap gap-2">
            {COMMON_PANTRY_INGREDIENTS.map((item) => {
              const active = selectedIngredients.some(
                (s) => s.toLowerCase() === item.key.toLowerCase()
              );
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
        </div>
      </section>

      {/* Results */}
      {response?.relaxedNoticeEn && (
        <div className="bg-[#FFF8F3] border border-[#F3D5C3] rounded-xl p-4 text-sm text-[#7C2D12]">
          {lang === 'hi' ? response.relaxedNoticeHi : response.relaxedNoticeEn}
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#1F241F]">
            {loading
              ? lang === 'hi'
                ? 'रेसिपी खोजी जा रही हैं...'
                : 'Finding matching recipes...'
              : lang === 'hi'
              ? `${response?.recommendations.length ?? 0} उपयुक्त रेसिपी`
              : `${response?.recommendations.length ?? 0} Matching Recipes`}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(response?.recommendations ?? []).map((rec) => (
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
      </section>
    </div>
  );
}
