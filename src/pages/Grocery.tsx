import { useStore } from '../store/useStore';
import { Trash2, ShoppingCart, Check, Plus } from 'lucide-react';

export default function Grocery() {
  const { grocery, recipes, toggleGrocery, clearGrocery, removeRecipeFromGrocery, navigate } = useStore();

  const recipeIds = [...new Set(grocery.map((g) => g.recipeId))];
  const recipesOnList = recipes.filter((r) => recipeIds.includes(r.id));
  const remaining = grocery.filter((g) => !g.checked).length;
  const done = grocery.length - remaining;

  return (
    <div className="max-w-[860px] mx-auto px-5 sm:px-8 pb-16">
      <header className="pt-10 sm:pt-14 pb-8">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-[12.5px] text-ink-3">
            <li>
              <button onClick={() => navigate('home')} className="hover:text-clay-600 transition-colors">
                Home
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-2 dark:text-paper-3 font-medium">Shopping list</li>
          </ol>
        </nav>

        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="eyebrow text-clay-600 dark:text-clay-400 mb-3">For the kitchen</p>
            <h1 className="font-display text-[clamp(30px,5vw,46px)] leading-[1.06] font-600">Shopping list</h1>
            {grocery.length > 0 && (
              <p className="mt-2 text-[14px] text-ink-3 tabular-nums" aria-live="polite">
                {remaining} to buy · {done} collected
              </p>
            )}
          </div>

          {grocery.length > 0 && (
            <button type="button" onClick={clearGrocery} className="btn-outline mb-1">
              <Trash2 size={14} aria-hidden="true" />
              Clear all
            </button>
          )}
        </div>
      </header>

      {grocery.length > 0 && (
        <div
          className="h-1.5 rounded-full bg-paper-2 dark:bg-night-2 overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={grocery.length}
          aria-valuenow={done}
          aria-label="Shopping progress"
        >
          <div
            className="h-full bg-olive-500 transition-all duration-500 ease-out"
            style={{ width: `${grocery.length ? (done / grocery.length) * 100 : 0}%` }}
          />
        </div>
      )}

      {grocery.length === 0 ? (
        <div className="py-20 text-center max-w-sm mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-paper-2 dark:bg-night-2 grid place-items-center mx-auto mb-4 text-ink-3">
            <ShoppingCart size={22} aria-hidden="true" />
          </div>
          <p className="font-display text-[23px] leading-tight font-600 mb-2">Your list is empty</p>
          <p className="text-[14.5px] leading-relaxed text-ink-3 mb-7">
            Open any recipe and tap <span className="font-semibold">Add to list</span> to build a
            shopping list from its ingredients.
          </p>
          <button type="button" onClick={() => navigate('recipes')} className="btn-primary">
            <Plus size={15} aria-hidden="true" />
            Browse recipes
          </button>
        </div>
      ) : (
        <div className="py-9 space-y-8">
          {/* Recipes on the list */}
          <div className="flex flex-wrap gap-2">
            {recipesOnList.map((r) => (
              <span
                key={r.id}
                className="flex items-center gap-2 pl-1.5 pr-1 py-1.5 rounded-full bg-white dark:bg-night-2 border hairline"
              >
                <img src={r.image} alt="" loading="lazy" className="w-6 h-6 rounded-full object-cover" />
                <span className="text-[12.5px] font-semibold pr-1 max-w-[150px] truncate">{r.title}</span>
                <button
                  type="button"
                  onClick={() => removeRecipeFromGrocery(r.id)}
                  aria-label={`Remove ${r.title} ingredients from list`}
                  className="w-7 h-7 grid place-items-center rounded-full text-ink-3 hover:bg-clay-50 hover:text-clay-600 dark:hover:bg-night-3 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>

          {/* Items */}
          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-0.5">
            {grocery.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  onClick={() => toggleGrocery(g.id)}
                  aria-pressed={g.checked}
                  className="w-full flex items-center gap-3 py-2.5 text-left group"
                >
                  <span
                    className={`w-[20px] h-[20px] shrink-0 rounded-[6px] border grid place-items-center transition-all ${
                      g.checked
                        ? 'bg-olive-500 border-olive-500 text-white'
                        : 'border-paper-3 dark:border-night-3 group-hover:border-clay-400'
                    }`}
                  >
                    {g.checked && <Check size={12} strokeWidth={3} aria-hidden="true" />}
                  </span>
                  <span className={`flex-1 text-[14.5px] leading-snug ${g.checked ? 'text-ink-3 line-through' : ''}`}>
                    <span className="font-semibold tabular-nums">
                      {g.amount > 0 ? `${g.amount} ${g.unit}` : g.unit}
                    </span>{' '}
                    {g.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
