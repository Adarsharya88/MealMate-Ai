import { useState } from 'react';
import { Heart, ShoppingBasket, UtensilsCrossed } from 'lucide-react';
import type { Language, Recipe, RecipeIngredient } from '../types.ts';
import { UI_STRINGS } from '../i18n/translations.ts';

interface RecipeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function RecipeImage({ src, alt, className = 'w-full h-48 object-cover' }: RecipeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F5EFE6] to-[#E8E0D2] text-[#7A6B57] ${className}`}
        aria-label={alt}
      >
        <UtensilsCrossed className="w-8 h-8 mb-1.5 opacity-70" />
        <span className="text-xs font-medium px-3 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface RecipeCardProps {
  recipe: Recipe;
  lang: Language;
  servings?: number;
  scaledCost?: number;
  matchedIngredients?: string[];
  missingIngredients?: RecipeIngredient[];
  matchReasons?: string[];
  isFavourite: boolean;
  onToggleFavourite: (recipeId: number) => void;
  onOpenDetail: (recipe: Recipe) => void;
  onAddMissing?: (recipe: Recipe, missing: RecipeIngredient[]) => void;
}

export function RecipeCard({
  recipe,
  lang,
  servings,
  scaledCost,
  matchedIngredients,
  missingIngredients,
  matchReasons,
  isFavourite,
  onToggleFavourite,
  onOpenDetail,
  onAddMissing
}: RecipeCardProps) {
  const t = UI_STRINGS[lang];
  const displayServings = servings ?? recipe.base_servings;
  const displayCost =
    scaledCost ?? Math.round((recipe.estimated_cost_inr * displayServings) / Math.max(1, recipe.base_servings));
  const title = lang === 'hi' ? recipe.name_hi : recipe.name_en;
  const desc = lang === 'hi' ? recipe.description_hi : recipe.description_en;

  return (
    <article className="bg-white border border-[#E6DFD3] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
      <div>
        <button
          type="button"
          onClick={() => onOpenDetail(recipe)}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[#C2410C]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F1E8]">
            <RecipeImage src={recipe.image_url} alt={title} className="w-full h-full object-cover" />
          </div>
        </button>

        <div className="p-5">
          {/* Clean unboxed metadata row per zero-pill discipline */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#545D54] mb-2 tabular-nums">
            <span className={recipe.is_vegetarian ? 'text-[#15803D] font-semibold' : 'text-[#C2410C] font-semibold'}>
              {recipe.is_vegetarian ? (lang === 'hi' ? 'शाकाहारी' : 'Veg') : lang === 'hi' ? 'नॉन-वेज' : 'Non-Veg'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{recipe.cuisine}</span>
            <span aria-hidden="true">·</span>
            <span>
              {recipe.total_time} {t.mins}
            </span>
            <span aria-hidden="true">·</span>
            <span>₹{displayCost}</span>
          </div>

          <h3 className="text-lg font-semibold text-[#1F241F] leading-snug mb-1.5">
            <button
              type="button"
              onClick={() => onOpenDetail(recipe)}
              className="text-left hover:text-[#C2410C] transition-colors focus-visible:outline-2 focus-visible:outline-[#C2410C]"
            >
              {title}
            </button>
          </h3>

          <p className="text-sm text-[#545D54] line-clamp-2 mb-3">{desc}</p>

          {matchReasons && matchReasons.length > 0 && (
            <p className="text-xs font-medium text-[#15803D] mb-2">
              {matchReasons.join(' · ')}
            </p>
          )}

          {matchedIngredients && matchedIngredients.length > 0 && (
            <div className="text-xs text-[#545D54] space-y-1 pt-2 border-t border-[#F0EAE0]">
              <p>
                <span className="font-semibold text-[#15803D]">
                  {lang === 'hi' ? 'उपलब्ध:' : 'Have:'}
                </span>{' '}
                {matchedIngredients.join(', ')}
              </p>
              {missingIngredients && missingIngredients.length > 0 ? (
                <p>
                  <span className="font-semibold text-[#C2410C]">{t.missingLabel}:</span>{' '}
                  {missingIngredients.map((m) => (lang === 'hi' ? m.name_hi : m.name)).join(', ')}
                </p>
              ) : (
                <p className="font-semibold text-[#15803D]">{t.readyToCook}</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-[#F5F1E8]">
        <button
          type="button"
          onClick={() => onOpenDetail(recipe)}
          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {t.viewRecipe}
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {onAddMissing && missingIngredients && missingIngredients.length > 0 && (
            <button
              type="button"
              onClick={() => onAddMissing(recipe, missingIngredients)}
              title={t.addMissingShop}
              className="p-2 text-[#15803D] hover:bg-[#EDF7F0] rounded-lg border border-[#D4E6D8] transition-colors"
              aria-label={t.addMissingShop}
            >
              <ShoppingBasket className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleFavourite(recipe.id)}
            aria-label={isFavourite ? t.savedFav : t.saveFav}
            className={`p-2 rounded-lg border transition-colors ${
              isFavourite
                ? 'text-[#C2410C] bg-[#FFF4ED] border-[#F3D5C3]'
                : 'text-[#545D54] hover:text-[#1F241F] border-[#E6DFD3]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavourite ? 'fill-[#C2410C]' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
}
