import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { Language, ShoppingListItem } from '../types.ts';

interface ShoppingListPageProps {
  lang: Language;
  items: ShoppingListItem[];
  onAddManual: (name: string, qty: string, category: ShoppingListItem['category']) => Promise<void>;
  onToggleItem: (id: number, purchased: boolean) => Promise<void>;
  onDeleteItem: (id: number) => Promise<void>;
  onClearPurchased: () => Promise<void>;
}

const CATEGORIES: ShoppingListItem['category'][] = [
  'Vegetables',
  'Dairy & Protein',
  'Pantry & Grains',
  'Spices & Oil'
];

const CATEGORY_HI: Record<ShoppingListItem['category'], string> = {
  Vegetables: 'सब्जियां व फल',
  'Dairy & Protein': 'डेयरी व प्रोटीन',
  'Pantry & Grains': 'दाल, चावल व आटा',
  'Spices & Oil': 'मसाले व तेल'
};

export function ShoppingListPage({
  lang,
  items,
  onAddManual,
  onToggleItem,
  onDeleteItem,
  onClearPurchased
}: ShoppingListPageProps) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [category, setCategory] = useState<ShoppingListItem['category']>('Vegetables');

  const pendingCount = items.filter((i) => !i.is_purchased).length;
  const purchasedCount = items.filter((i) => i.is_purchased).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onAddManual(name.trim(), qty.trim() || '1 pack', category);
    setName('');
    setQty('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#1F241F]">
            {lang === 'hi' ? 'स्मार्ट शॉपिंग लिस्ट' : 'Smart Shopping List'}
          </h1>
          <p className="text-[#545D54] mt-1 tabular-nums">
            {lang === 'hi'
              ? `खरीदने के लिए ${pendingCount} सामान बाकी · ${purchasedCount} खरीदा जा चुका है`
              : `${pendingCount} items to buy · ${purchasedCount} purchased`}
          </p>
        </div>

        {purchasedCount > 0 && (
          <button
            type="button"
            onClick={onClearPurchased}
            className="px-4 py-2 text-sm font-medium text-[#C2410C] bg-[#FFF4ED] hover:bg-[#FDE6D8] border border-[#F3D5C3] rounded-xl transition-colors"
          >
            {lang === 'hi' ? 'खरीदे गए आइटम हटाएं' : 'Clear Purchased Items'}
          </button>
        )}
      </div>

      {/* Add item form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E6DFD3] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={lang === 'hi' ? 'सामान का नाम (जैसे टमाटर, पनीर)' : 'Item name (e.g. Fresh Spinach, Paneer)'}
          className="sm:col-span-5 text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3.5 py-2.5 text-[#1F241F]"
        />
        <input
          type="text"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          placeholder={lang === 'hi' ? 'मात्रा (जैसे 500 ग्राम)' : 'Quantity (e.g. 500 g)'}
          className="sm:col-span-3 text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3.5 py-2.5 text-[#1F241F]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ShoppingListItem['category'])}
          aria-label="Category"
          className="sm:col-span-2 text-sm bg-[#FCFBF7] border border-[#E6DFD3] rounded-xl px-3 py-2.5 text-[#1F241F]"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {lang === 'hi' ? CATEGORY_HI[c] : c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
        </button>
      </form>

      {/* Grouped Shopping List */}
      {items.length === 0 ? (
        <div className="bg-white border border-[#E6DFD3] rounded-2xl p-10 text-center text-[#545D54]">
          {lang === 'hi'
            ? 'आपकी शॉपिंग लिस्ट खाली है। किसी भी रेसिपी से कम सामग्री जोड़ें या ऊपर लिखें।'
            : 'Your shopping list is empty. Add missing ingredients from any recipe or type an item above.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CATEGORIES.map((cat) => {
            const catItems = items.filter((i) => i.category === cat);
            if (catItems.length === 0) return null;
            return (
              <section key={cat} className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                <h2 className="text-lg font-semibold text-[#1F241F] mb-3 pb-2 border-b border-[#F0EAE0]">
                  {lang === 'hi' ? CATEGORY_HI[cat] : cat}
                </h2>
                <ul className="divide-y divide-[#F5F1E8]">
                  {catItems.map((item) => (
                    <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleItem(item.id, !item.is_purchased)}
                        className="flex items-start gap-3 text-left flex-1 min-w-0"
                      >
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            item.is_purchased
                              ? 'bg-[#15803D] border-[#15803D] text-white'
                              : 'bg-white border-[#C8BFB0]'
                          }`}
                        >
                          {item.is_purchased && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium ${
                              item.is_purchased ? 'line-through text-[#8B918B]' : 'text-[#1F241F]'
                            }`}
                          >
                            {item.ingredient_name}
                          </div>
                          <div className="text-xs text-[#545D54] tabular-nums">
                            {item.quantity_display}
                            {item.source_recipe_name ? ` · ${item.source_recipe_name}` : ''}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        aria-label={`Remove ${item.ingredient_name}`}
                        className="p-1.5 text-[#7A7E7A] hover:text-[#C2410C] rounded-lg transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
