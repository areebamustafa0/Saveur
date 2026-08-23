import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { DayOfWeek, MealType } from '../types';
import {
  Plus,
  Trash2,
  ShoppingCart,
  Flame,
  Search,
  X,
  Sparkles,
} from 'lucide-react';

const DAYS: { id: DayOfWeek; label: string }[] = [
  { id: 'Mon', label: 'Monday' },
  { id: 'Tue', label: 'Tuesday' },
  { id: 'Wed', label: 'Wednesday' },
  { id: 'Thu', label: 'Thursday' },
  { id: 'Fri', label: 'Friday' },
  { id: 'Sat', label: 'Saturday' },
  { id: 'Sun', label: 'Sunday' },
];

const SLOTS: { id: MealType; label: string; icon: string }[] = [
  { id: 'breakfast', label: 'Breakfast', icon: '🍳' },
  { id: 'lunch', label: 'Lunch', icon: '🥗' },
  { id: 'dinner', label: 'Dinner', icon: '🍽️' },
  { id: 'snack', label: 'Snacks & Drinks', icon: '🍎' },
];

export default function MealPlanner() {
  const {
    mealPlan,
    recipes,
    addMealToPlan,
    removeMealFromPlan,
    clearMealPlan,
    generateGroceryFromMealPlan,
    setSelectedRecipe,
    navigate,
    showToast,
  } = useStore();

  const [activeDay, setActiveDay] = useState<DayOfWeek>('Mon');
  const [pickerSlot, setPickerSlot] = useState<{ day: DayOfWeek; type: MealType } | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');

  // Total weekly plan stats
  const totalMealsCount = useMemo(() => {
    let count = 0;
    DAYS.forEach((d) => {
      SLOTS.forEach((s) => {
        if (mealPlan[d.id]?.[s.id]) count++;
      });
    });
    return count;
  }, [mealPlan]);

  // Day total calories
  const dayCalories = useMemo(() => {
    const slot = mealPlan[activeDay];
    if (!slot) return 0;
    let sum = 0;
    SLOTS.forEach((s) => {
      const r = slot[s.id];
      if (r) sum += r.calories || 0;
    });
    return sum;
  }, [mealPlan, activeDay]);

  // Filtered recipes for slot picker
  const pickerResults = useMemo(() => {
    const q = pickerQuery.toLowerCase().trim();
    if (!q) return recipes.slice(0, 10);
    return recipes.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [recipes, pickerQuery]);

  // Auto-fill sample weekly menu
  const handleAutoFill = () => {
    if (recipes.length < 3) return;
    DAYS.forEach((d, i) => {
      const b = recipes[i % recipes.length];
      const l = recipes[(i + 2) % recipes.length];
      const din = recipes[(i + 4) % recipes.length];
      addMealToPlan(d.id, 'breakfast', b);
      addMealToPlan(d.id, 'lunch', l);
      addMealToPlan(d.id, 'dinner', din);
    });
    showToast('✨ Generated a balanced 7-day meal plan!');
  };

  return (
    <div className="page pb-20">
      {/* Header */}
      <header className="pt-10 sm:pt-14 pb-8 border-b hairline">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-[12.5px] text-ink-3">
            <li>
              <button onClick={() => navigate('home')} className="hover:text-clay-600 transition-colors">
                Home
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-2 dark:text-paper-3 font-medium">Meal Planner</li>
          </ol>
        </nav>

        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="eyebrow text-clay-600 dark:text-clay-400 mb-2">Weekly Menu</p>
            <h1 className="font-display text-[clamp(30px,5vw,46px)] leading-[1.06] font-600">
              Interactive Meal Planner
            </h1>
            <p className="mt-2 text-[15px] text-ink-2 dark:text-paper-3">
              Plan your week, calculate daily calories, and generate a 1-click shopping list.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {totalMealsCount === 0 ? (
              <button type="button" onClick={handleAutoFill} className="btn-outline">
                <Sparkles size={16} className="text-clay-500" />
                Auto-Fill Sample Week
              </button>
            ) : (
              <>
                <button type="button" onClick={generateGroceryFromMealPlan} className="btn-primary">
                  <ShoppingCart size={16} />
                  Generate Shopping List
                </button>
                <button type="button" onClick={clearMealPlan} className="btn-outline">
                  <Trash2 size={14} />
                  Clear Plan
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Days Tabs */}
      <div className="my-8 flex gap-2 overflow-x-auto no-scrollbar pb-2">
        {DAYS.map((d) => {
          const slot = mealPlan[d.id];
          const hasMeals = slot && (slot.breakfast || slot.lunch || slot.dinner || slot.snack);
          const isActive = activeDay === d.id;

          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setActiveDay(d.id)}
              className={`flex-1 min-w-[100px] p-3 rounded-2xl border text-center transition-all ${
                isActive
                  ? 'bg-ink dark:bg-paper text-paper dark:text-ink border-transparent shadow-md scale-[1.02]'
                  : 'bg-white dark:bg-night-2 border-paper-3 dark:border-night-3 text-ink-2 dark:text-paper-3 hover:border-clay-400'
              }`}
            >
              <span className="text-[11px] uppercase tracking-wider font-bold block mb-1">
                {d.id}
              </span>
              <span className="text-[13px] font-semibold block">{d.label}</span>
              {hasMeals && (
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-clay-500 mt-1" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Day Overview Card */}
      <div className="surface border hairline rounded-3xl p-6 sm:p-8 lift-soft">
        <div className="flex items-center justify-between pb-6 mb-6 border-b hairline flex-wrap gap-4">
          <div>
            <h2 className="font-display text-[24px] font-600">
              {DAYS.find((d) => d.id === activeDay)?.label}&rsquo;s Menu
            </h2>
            <p className="text-[13.5px] text-ink-3 mt-1">
              Tap any slot below to assign or swap a recipe.
            </p>
          </div>

          <div className="flex items-center gap-4 text-[13.5px] tabular-nums">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-paper-2 dark:bg-night-3 font-semibold text-ink dark:text-paper">
              <Flame size={14} className="text-clay-500" />
              {dayCalories} cal total
            </span>
          </div>
        </div>

        {/* Meal Slots List */}
        <div className="grid gap-4 sm:grid-cols-2">
          {SLOTS.map((s) => {
            const recipe = mealPlan[activeDay]?.[s.id];

            return (
              <div
                key={s.id}
                className="p-4 rounded-2xl border hairline bg-paper-2/40 dark:bg-night-3/40 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[13px] font-bold text-ink-2 dark:text-paper-3 flex items-center gap-1.5">
                    <span>{s.icon}</span> {s.label}
                  </span>
                  {recipe && (
                    <button
                      type="button"
                      onClick={() => removeMealFromPlan(activeDay, s.id)}
                      className="text-[12px] text-ink-3 hover:text-clay-600 dark:hover:text-clay-400 font-semibold"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {recipe ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 cursor-pointer"
                      onClick={() => setSelectedRecipe(recipe)}
                    />
                    <div className="flex-1 min-w-0">
                      <h4
                        className="font-display text-[16px] font-600 clamp-1 cursor-pointer hover:text-clay-600 transition-colors"
                        onClick={() => setSelectedRecipe(recipe)}
                      >
                        {recipe.title}
                      </h4>
                      <p className="text-[12px] text-ink-3 mt-0.5 flex items-center gap-2">
                        <span>{recipe.cuisine}</span>
                        <span>·</span>
                        <span>{recipe.calories} cal</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPickerSlot({ day: activeDay, type: s.id })}
                    className="w-full h-16 rounded-xl border border-dashed hairline flex items-center justify-center gap-2 text-[13px] font-semibold text-ink-3 hover:border-clay-400 hover:text-clay-600 transition-colors"
                  >
                    <Plus size={16} /> Assign {s.label}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recipe Picker Modal */}
      {pickerSlot && (
        <div
          className="fixed inset-0 z-[75] fade"
          role="dialog"
          aria-modal="true"
          aria-label="Pick recipe for meal plan"
        >
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={() => setPickerSlot(null)} />

          <div className="relative mx-auto mt-[8vh] w-[min(580px,92vw)] max-h-[80vh] surface rounded-3xl border hairline lift-hi flex flex-col sheet-up overflow-hidden">
            <div className="p-5 border-b hairline flex items-center justify-between">
              <div>
                <h3 className="font-display text-[19px] font-600">
                  Select {SLOTS.find((s) => s.id === pickerSlot.type)?.label} for {pickerSlot.day}
                </h3>
                <p className="text-[12px] text-ink-3">Choose from your recipe library</p>
              </div>
              <button
                type="button"
                onClick={() => setPickerSlot(null)}
                className="w-8 h-8 grid place-items-center rounded-full hover:bg-paper-2 dark:hover:bg-night-3 text-ink-3"
              >
                <X size={16} />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4 border-b hairline">
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
                <input
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Search recipes..."
                  className="w-full h-10 pl-10 pr-4 rounded-xl border hairline bg-paper dark:bg-night-2 text-[13.5px]"
                />
              </div>
            </div>

            {/* Recipe List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {pickerResults.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    addMealToPlan(pickerSlot.day, pickerSlot.type, r);
                    setPickerSlot(null);
                  }}
                  className="w-full flex items-center gap-3.5 p-3 rounded-2xl hover:bg-paper-2 dark:hover:bg-night-3 transition-colors text-left"
                >
                  <img src={r.image} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display text-[15px] font-600 truncate">{r.title}</h4>
                    <p className="text-[12px] text-ink-3 flex items-center gap-2">
                      <span>{r.cuisine}</span>
                      <span>·</span>
                      <span>{r.cookingTime} min</span>
                      <span>·</span>
                      <span>{r.calories} cal</span>
                    </p>
                  </div>
                  <span className="btn-primary h-8 px-3 text-[12px]">Select</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
