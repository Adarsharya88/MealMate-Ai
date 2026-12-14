import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Heart,
  Minus,
  Plus,
  ShoppingBasket,
  Utensils
} from 'lucide-react';
import type { Language, MealSlot, Recipe } from '../types.ts';
import { MEAL_SLOT_LABELS, UI_STRINGS } from '../i18n/translations.ts';
import { RecipeImage } from './RecipeCard.tsx';

interface RecipeDetailViewProps {
  recipe: Recipe;
  lang: Language;
  defaultServings: number;
  isFavourite: boolean;
  onBack: () => void;
  onToggleFavourite: (recipeId: number) => void;
  onAddIngredientsToShopping: (recipe: Recipe, servings: number) => Promise<void>;
  onMarkCooked: (recipe: Recipe, mealSlot: MealSlot, servings: number) => Promise<void>;
}

function formatQty(qty: number, unit: string): string {
  const rounded = Math.round(qty * 4) / 4;
  const numStr = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
  return `${numStr} ${unit}`;
}

export function RecipeDetailView({
  recipe,
  lang,
  defaultServings,
  isFavourite,
  onBack,
  onToggleFavourite,
  onAddIngredientsToShopping,
  onMarkCooked
}: RecipeDetailViewProps) {
  const t = UI_STRINGS[lang];
  const [servings, setServings] = useState<number>(defaultServings || recipe.base_servings);
  const [mealSlot, setMealSlot] = useState<MealSlot>(recipe.meal_types[0] || 'lunch');
  const [shopAdded, setShopAdded] = useState(false);
  const [cookedSaved, setCookedSaved] = useState(false);

  const ratio = servings / Math.max(1, recipe.base_servings);
  const scaledCost = Math.round(recipe.estimated_cost_inr * ratio);
  const title = lang === 'hi' ? recipe.name_hi : recipe.name_en;
  const desc = lang === 'hi' ? recipe.description_hi : recipe.description_en;
  const steps = lang === 'hi' ? recipe.steps_hi : recipe.steps_en;

  const handleAddShopping = async () => {
    await onAddIngredientsToShopping(recipe, servings);
    setShopAdded(true);
    setTimeout(() => setShopAdded(false), 3000);
  };

  const handleCooked = async () => {
    await onMarkCooked(recipe, mealSlot, servings);
    setCookedSaved(true);
    setTimeout(() => setCookedSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#545D54] hover:text-[#1F241F] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'hi' ? 'वापस जाएं' : 'Back to recipes'}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleFavourite(recipe.id)}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
            isFavourite
              ? 'bg-[#FFF4ED] text-[#C2410C] border-[#F3D5C3]'
              : 'bg-white text-[#1F241F] border-[#E6DFD3] hover:bg-[#F5F1E8]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavourite ? 'fill-[#C2410C]' : ''}`} />
          <span>{isFavourite ? t.savedFav : t.saveFav}</span>
        </button>
      </div>

      {/* Hero Split */}
      <div className="bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 min-h-[260px] bg-[#F5F1E8]">
          <RecipeImage src={recipe.image_url} alt={title} className="w-full h-full object-cover" />
        </div>

        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#545D54] mb-3">
              <span className={recipe.is_vegetarian ? 'text-[#15803D] font-semibold' : 'text-[#C2410C] font-semibold'}>
                {recipe.is_vegetarian ? (lang === 'hi' ? 'शाकाहारी' : 'Vegetarian') : lang === 'hi' ? 'नॉन-वेज' : 'Non-Vegetarian'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{recipe.cuisine}</span>
              <span aria-hidden="true">·</span>
              <span>{recipe.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{recipe.meal_types.map((m) => MEAL_SLOT_LABELS[m][lang]).join(' / ')}</span>
            </div>

            <h1 className="text-2xl lg:text-3xl font-semibold text-[#1F241F] mb-3">{title}</h1>
            <p className="text-[#545D54] text-base leading-relaxed">{desc}</p>
          </div>

          {/* 4-column metric bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E6DFD3] tabular-nums">
            <div>
              <div className="text-xs text-[#545D54]">{lang === 'hi' ? 'तैयारी समय' : 'Prep Time'}</div>
              <div className="text-base font-semibold text-[#1F241F] flex items-center gap-1.5 mt-0.5">
                <Clock className="w-4 h-4 text-[#C2410C]" />
                {recipe.prep_time} {t.mins}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#545D54]">{lang === 'hi' ? 'पकाने का समय' : 'Cook Time'}</div>
              <div className="text-base font-semibold text-[#1F241F] mt-0.5">
                {recipe.cook_time} {t.mins}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#545D54]">{lang === 'hi' ? 'अनुमानित खर्च' : 'Est. Cost'}</div>
              <div className="text-base font-semibold text-[#15803D] mt-0.5">
                ₹{scaledCost} ({servings} {lang === 'hi' ? 'लोग' : 'serv'})
              </div>
            </div>
            <div>
              <div className="text-xs text-[#545D54]">{lang === 'hi' ? 'कैलोरी / व्यक्ति' : 'Per Serving'}</div>
              <div className="text-base font-semibold text-[#1F241F] mt-0.5">
                {recipe.calories} kcal
              </div>
            </div>
          </div>

          {/* Portion scaler + actions */}
          <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-[#E6DFD3]">
            <div className="flex items-center gap-2 bg-[#FCFBF7] border border-[#E6DFD3] rounded-lg px-3 py-1.5">
              <span className="text-xs font-medium text-[#545D54]">
                {lang === 'hi' ? 'परिवार के सदस्य:' : 'Servings:'}
              </span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                className="p-1 rounded hover:bg-[#EAE3D5] text-[#1F241F]"
                aria-label="Decrease servings"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-nums text-sm font-semibold w-6 text-center">{servings}</span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.min(12, s + 1))}
                className="p-1 rounded hover:bg-[#EAE3D5] text-[#1F241F]"
                aria-label="Increase servings"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddShopping}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#15803D] bg-[#EDF7F0] hover:bg-[#DEF0E3] border border-[#C6E2CD] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {shopAdded ? <Check className="w-4 h-4" /> : <ShoppingBasket className="w-4 h-4" />}
              <span>{shopAdded ? (lang === 'hi' ? 'सूची में जोड़ा गया' : 'Added to List') : t.addAllShop}</span>
            </button>

            <div className="flex items-center gap-2">
              <select
                value={mealSlot}
                onChange={(e) => setMealSlot(e.target.value as MealSlot)}
                aria-label="Select meal slot"
                className="text-sm bg-white border border-[#E6DFD3] rounded-lg px-2.5 py-2 text-[#1F241F]"
              >
                {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealSlot[]).map((slot) => (
                  <option key={slot} value={slot}>
                    {MEAL_SLOT_LABELS[slot][lang]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleCooked}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {cookedSaved ? <Check className="w-4 h-4" /> : <Utensils className="w-4 h-4" />}
                <span>{cookedSaved ? t.cookedBadge : t.cookToday}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Ingredients + Step-by-step instructions + Estimated Nutrition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-[#1F241F] mb-1">
              {lang === 'hi' ? 'आवश्यक सामग्री' : 'Ingredients'}
            </h2>
            <p className="text-xs text-[#545D54] mb-4">
              {lang === 'hi'
                ? `${servings} लोगों के लिए मात्रा अपने आप बदली गई है`
                : `Automatically scaled for ${servings} ${servings === 1 ? 'person' : 'family members'}`}
            </p>
            <ul className="divide-y divide-[#F0EAE0]">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="text-[#1F241F] font-medium">
                    {lang === 'hi' ? ing.name_hi : ing.name}
                  </span>
                  <span className="font-mono-nums text-[#545D54] whitespace-nowrap">
                    {formatQty(ing.quantity * ratio, ing.unit)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-[#1F241F] mb-1">
              {lang === 'hi' ? 'अनुमानित पोषण (प्रति व्यक्ति)' : 'Estimated Nutrition (Per Serving)'}
            </h2>
            <p className="text-xs text-[#545D54] mb-4">
              {lang === 'hi'
                ? 'घर की सामान्य सामग्री के आधार पर अनुमान'
                : 'Approximate values based on standard home-cooked portions'}
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm tabular-nums">
              <div className="p-3 bg-[#FCFBF7] rounded-lg border border-[#EFE9DD]">
                <div className="text-xs text-[#545D54]">{lang === 'hi' ? 'कैलोरी' : 'Calories'}</div>
                <div className="font-semibold text-[#1F241F]">{recipe.calories} kcal</div>
              </div>
              <div className="p-3 bg-[#FCFBF7] rounded-lg border border-[#EFE9DD]">
                <div className="text-xs text-[#545D54]">{lang === 'hi' ? 'प्रोटीन' : 'Protein'}</div>
                <div className="font-semibold text-[#15803D]">{recipe.protein_g} g</div>
              </div>
              <div className="p-3 bg-[#FCFBF7] rounded-lg border border-[#EFE9DD]">
                <div className="text-xs text-[#545D54]">{lang === 'hi' ? 'कार्बोहाइड्रेट' : 'Carbs'}</div>
                <div className="font-semibold text-[#1F241F]">{recipe.carbs_g} g</div>
              </div>
              <div className="p-3 bg-[#FCFBF7] rounded-lg border border-[#EFE9DD]">
                <div className="text-xs text-[#545D54]">{lang === 'hi' ? 'वसा / सोडियम' : 'Fat / Sodium'}</div>
                <div className="font-semibold text-[#1F241F]">
                  {recipe.fat_g} g · {recipe.sodium_mg} mg
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E6DFD3] rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-[#1F241F] mb-4">
            {lang === 'hi' ? 'बनाने की विधि (चरणबद्ध निर्देश)' : 'Step-by-Step Cooking Instructions'}
          </h2>
          <ol className="space-y-4">
            {steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-4 pb-4 border-b border-[#F5F1E8] last:border-b-0 last:pb-0">
                <span className="font-mono-nums text-sm font-semibold text-[#C2410C] bg-[#FFF4ED] border border-[#F3D5C3] w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-[#1F241F] text-base leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
