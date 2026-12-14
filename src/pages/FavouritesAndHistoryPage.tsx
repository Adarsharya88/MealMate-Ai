import { Calendar, Heart } from 'lucide-react';
import type { CookingHistoryItem, Language, Recipe } from '../types.ts';
import { MEAL_SLOT_LABELS } from '../i18n/translations.ts';
import { RecipeCard } from '../components/RecipeCard.tsx';

interface FavouritesAndHistoryPageProps {
  lang: Language;
  favourites: Recipe[];
  favouriteIds: number[];
  history: CookingHistoryItem[];
  familySize: number;
  onToggleFavourite: (id: number) => void;
  onOpenRecipe: (r: Recipe) => void;
}

export function FavouritesAndHistoryPage({
  lang,
  favourites,
  favouriteIds,
  history,
  familySize,
  onToggleFavourite,
  onOpenRecipe
}: FavouritesAndHistoryPageProps) {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold text-[#1F241F]">
          {lang === 'hi' ? 'पसंदीदा रेसिपी और कुकिंग इतिहास' : 'Favourite Recipes & Cooking History'}
        </h1>
        <p className="text-[#545D54] mt-1">
          {lang === 'hi'
            ? 'आपके परिवार के पसंदीदा व्यंजन और हाल ही में बनाए गए भोजन का रिकॉर्ड।'
            : 'Your personal family recipe collection and a log of previously prepared meals.'}
        </p>
      </div>

      {/* Saved Favourites */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#C2410C] fill-[#C2410C]" />
          <h2 className="text-2xl font-semibold text-[#1F241F]">
            {lang === 'hi' ? `सहेजी गई रेसिपी (${favourites.length})` : `Saved Favourites (${favourites.length})`}
          </h2>
        </div>

        {favourites.length === 0 ? (
          <div className="bg-white border border-[#E6DFD3] rounded-2xl p-8 text-center text-[#545D54]">
            {lang === 'hi'
              ? 'अभी कोई पसंदीदा रेसिपी नहीं है। किसी भी डिश पर दिल (Heart) आइकन दबाएं।'
              : 'No saved favourites yet. Click the heart icon on any recipe to keep it in your collection.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favourites.map((r) => (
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
        )}
      </section>

      {/* Previously Prepared Meals */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#15803D]" />
          <h2 className="text-2xl font-semibold text-[#1F241F]">
            {lang === 'hi' ? 'पहले बनाए गए भोजन' : 'Previously Prepared Meals'}
          </h2>
        </div>

        <div className="bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden">
          {history.length === 0 ? (
            <div className="p-8 text-center text-[#545D54]">
              {lang === 'hi'
                ? 'अभी कोई इतिहास दर्ज नहीं है। रेसिपी खोलकर "आज यही बनाएं" पर क्लिक करें।'
                : 'No meals logged yet. Open any recipe and click "Cook This Today" to track it.'}
            </div>
          ) : (
            <div className="divide-y divide-[#F0EAE0]">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 hover:bg-[#FCFBF7]"
                >
                  <div>
                    <div className="text-xs text-[#545D54] tabular-nums">
                      {item.cooked_date} · {MEAL_SLOT_LABELS[item.meal_slot][lang]} · {item.servings_cooked}{' '}
                      {lang === 'hi' ? 'लोग' : 'servings'}
                    </div>
                    <div className="text-base font-semibold text-[#1F241F] mt-0.5">
                      {item.recipe
                        ? lang === 'hi'
                          ? item.recipe.name_hi
                          : item.recipe.name_en
                        : `Recipe #${item.recipe_id}`}
                    </div>
                    {item.notes && <p className="text-xs text-[#545D54] mt-0.5">{item.notes}</p>}
                  </div>
                  {item.recipe && (
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(item.recipe!)}
                      className="px-3.5 py-1.5 text-xs font-medium text-[#1F241F] bg-[#FCFBF7] border border-[#E6DFD3] hover:bg-[#F2ECE0] rounded-lg"
                    >
                      {lang === 'hi' ? 'रेसिपी देखें' : 'Open Recipe'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
