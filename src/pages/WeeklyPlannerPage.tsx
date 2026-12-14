import { useState } from 'react';
import { CalendarDays, Check, RefreshCw, ShoppingBasket, X } from 'lucide-react';
import type { Language, MealSlot, Recipe, UserProfile, WeeklyPlanSlot } from '../types.ts';
import { DAY_LABELS, MEAL_SLOT_LABELS, UI_STRINGS } from '../i18n/translations.ts';

interface WeeklyPlannerPageProps {
  lang: Language;
  profile: UserProfile;
  weeklyPlan: WeeklyPlanSlot[];
  recipes: Recipe[];
  onGenerateWeek: () => Promise<void>;
  onUpdateSlot: (day: string, slot: MealSlot, recipeId: number) => Promise<void>;
  onGenerateWeeklyShopping: () => Promise<number>;
  onOpenRecipe: (r: Recipe) => void;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

export function WeeklyPlannerPage({
  lang,
  profile,
  weeklyPlan,
  recipes,
  onGenerateWeek,
  onUpdateSlot,
  onGenerateWeeklyShopping,
  onOpenRecipe
}: WeeklyPlannerPageProps) {
  const t = UI_STRINGS[lang];
  const [generating, setGenerating] = useState(false);
  const [shopMsg, setShopMsg] = useState<string | null>(null);
  const [editingCell, setEditingCell] = useState<{ day: string; slot: MealSlot } | null>(null);

  const handleRegenerate = async () => {
    setGenerating(true);
    try {
      await onGenerateWeek();
    } finally {
      setGenerating(false);
    }
  };

  const handleWeeklyShopping = async () => {
    const count = await onGenerateWeeklyShopping();
    setShopMsg(
      lang === 'hi'
        ? `सप्ताह की ${count} सामग्री शॉपिंग लिस्ट में जोड़ी गई`
        : `Added ${count} weekly ingredients to your Shopping List`
    );
    setTimeout(() => setShopMsg(null), 4000);
  };

  const getSlotRecipe = (day: string, slot: MealSlot): WeeklyPlanSlot | undefined =>
    weeklyPlan.find((p) => p.day_of_week === day && p.meal_slot === slot);

  // Filter candidate recipes for swap modal (respecting vegetarian/gluten/lactose preferences)
  const swapCandidates = editingCell
    ? recipes.filter((r) => {
        if (profile.dietary_preferences.includes('vegetarian') && !r.is_vegetarian) return false;
        if (profile.health_requirements.includes('gluten_free') && r.contains_gluten) return false;
        if (profile.health_requirements.includes('lactose_free') && r.contains_dairy) return false;
        return r.meal_types.includes(editingCell.slot);
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#1F241F]">
            {lang === 'hi' ? '7-दिवसीय स्मार्ट मील प्लानर' : 'Weekly Meal Planner'}
          </h1>
          <p className="text-[#545D54] mt-1">
            {lang === 'hi'
              ? 'नाश्ता, दोपहर का खाना, शाम का नाश्ता और रात का खाना — बिना बार-बार दोहराए संतुलित योजना।'
              : 'Balanced 7-day plan avoiding frequent repeats, tailored to your family profile.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleWeeklyShopping}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#15803D] bg-[#EDF7F0] hover:bg-[#DEF0E3] border border-[#C6E2CD] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBasket className="w-4 h-4" />
            <span>{lang === 'hi' ? 'सप्ताह की शॉपिंग लिस्ट बनाएं' : 'Create Weekly Shopping List'}</span>
          </button>

          <button
            type="button"
            onClick={handleRegenerate}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
            <span>{lang === 'hi' ? 'नया साप्ताहिक प्लान बनाएं' : 'Auto-Generate Balanced Week'}</span>
          </button>
        </div>
      </div>

      {shopMsg && (
        <div className="bg-[#EDF7F0] border border-[#C6E2CD] rounded-xl p-4 text-sm text-[#15803D] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{shopMsg}</span>
        </div>
      )}

      {/* 7-day planner table/cards */}
      <div className="space-y-4">
        {DAYS.map((day) => (
          <div key={day} className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-[#F0EAE0]">
              <CalendarDays className="w-4 h-4 text-[#C2410C]" />
              <h2 className="text-lg font-semibold text-[#1F241F]">{DAY_LABELS[day][lang]}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SLOTS.map((slot) => {
                const entry = getSlotRecipe(day, slot);
                const rec = entry?.recipe;
                return (
                  <div
                    key={slot}
                    className="bg-[#FCFBF7] border border-[#EFE9DD] rounded-xl p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-medium text-[#545D54]">{MEAL_SLOT_LABELS[slot][lang]}</div>
                      {rec ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenRecipe(rec)}
                            className="text-sm font-semibold text-[#1F241F] hover:text-[#C2410C] text-left mt-1 line-clamp-2"
                          >
                            {lang === 'hi' ? rec.name_hi : rec.name_en}
                          </button>
                          <div className="text-xs text-[#545D54] mt-1 tabular-nums">
                            {rec.cuisine} · {rec.total_time} {t.mins}
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-[#545D54] mt-1">
                          {lang === 'hi' ? 'चयन नहीं हुआ' : 'Not set'}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#EAE3D5]">
                      <button
                        type="button"
                        onClick={() => setEditingCell({ day, slot })}
                        className="text-xs font-semibold text-[#C2410C] hover:underline"
                      >
                        {lang === 'hi' ? 'बदलें' : 'Swap Dish'}
                      </button>
                      {rec && (
                        <button
                          type="button"
                          onClick={() => onOpenRecipe(rec)}
                          className="text-xs text-[#545D54] hover:text-[#1F241F]"
                        >
                          {lang === 'hi' ? 'देखें' : 'Details'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Swap Dish Modal */}
      {editingCell && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6DFD3] rounded-2xl max-w-lg w-full max-h-[80vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6DFD3] flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#1F241F]">
                {DAY_LABELS[editingCell.day][lang]} · {MEAL_SLOT_LABELS[editingCell.slot][lang]}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="p-1.5 rounded-lg hover:bg-[#F5F1E8] text-[#545D54]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto divide-y divide-[#F0EAE0]">
              {(swapCandidates.length > 0 ? swapCandidates : recipes).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={async () => {
                    await onUpdateSlot(editingCell.day, editingCell.slot, r.id);
                    setEditingCell(null);
                  }}
                  className="w-full py-3 px-2 text-left hover:bg-[#FCFBF7] rounded-lg flex items-center justify-between gap-4 transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#1F241F]">
                      {lang === 'hi' ? r.name_hi : r.name_en}
                    </div>
                    <div className="text-xs text-[#545D54] tabular-nums">
                      {r.cuisine} · {r.total_time} {t.mins} · ₹{r.estimated_cost_inr}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#C2410C] shrink-0">
                    {lang === 'hi' ? 'चुनें' : 'Select'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
