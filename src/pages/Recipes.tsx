import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import RecipeCard, { RecipeCardSkeleton } from '../components/RecipeCard';
import {
  categories,
  collections,
  DIET_FILTERS,
  TIME_FILTERS,
  SORTS,
  SortId,
  searchRecipes,
  sortRecipes,
} from '../data/catalog';
import { Search, X, SlidersHorizontal, ChevronDown } from 'lucide-react';

const PAGE = 12;

export default function Recipes() {
  const { recipes, routeParam, navigate, catalogStatus, catalogError, loadRecipeCatalog } = useStore();

  const paramCategory = routeParam?.startsWith('cat:') ? routeParam.slice(4) : null;
  const paramCollection = routeParam?.startsWith('col:') ? routeParam.slice(4) : null;

  const [q, setQ] = useState('');
  const [category, setCategory] = useState<string | null>(paramCategory);
  const [diet, setDiet] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [sort, setSort] = useState<SortId>('featured');
  const [visible, setVisible] = useState(PAGE);
  const [sheet, setSheet] = useState(false);

  useEffect(() => setCategory(paramCategory), [paramCategory]);
  useEffect(() => setVisible(PAGE), [q, category, diet, time, sort, paramCollection]);
  useEffect(() => {
    document.body.style.overflow = sheet ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sheet]);

  const activeCategory = categories.find((c) => c.id === category) ?? null;
  const activeCollection = collections.find((c) => c.id === paramCollection) ?? null;

  const results = useMemo(() => {
    let list = recipes;
    if (activeCollection) list = list.filter(activeCollection.match);
    if (activeCategory) list = list.filter(activeCategory.match);
    if (diet) list = list.filter(DIET_FILTERS.find((d) => d.id === diet)!.match);
    if (time) list = list.filter(TIME_FILTERS.find((t) => t.id === time)!.match);
    list = searchRecipes(list, q);
    return sortRecipes(list, sort);
  }, [recipes, activeCollection, activeCategory, diet, time, q, sort]);

  const shown = results.slice(0, visible);
  const activeCount = [category, diet, time].filter(Boolean).length;
  const loading = catalogStatus === 'loading' && recipes.length < 20;

  const reset = () => {
    setQ('');
    setCategory(null);
    setDiet(null);
    setTime(null);
    setSort('featured');
    if (routeParam) navigate('recipes', null);
  };

  const heading = activeCollection?.title ?? activeCategory?.label ?? 'All recipes';
  const intro =
    activeCollection?.blurb ??
    activeCategory?.blurb ??
    'Every recipe we publish, in one place. Filter by what you feel like cooking, what you have in the fridge, or how much time you have.';

  const Filters = () => (
    <div className="space-y-6">
      <fieldset>
        <legend className="eyebrow text-ink-3 mb-3">Category</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(category === c.id ? null : c.id)}
              aria-pressed={category === c.id}
              className={category === c.id ? 'chip-on' : 'chip'}
            >
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="eyebrow text-ink-3 mb-3">Dietary</legend>
        <div className="flex flex-wrap gap-2">
          {DIET_FILTERS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDiet(diet === d.id ? null : d.id)}
              aria-pressed={diet === d.id}
              className={diet === d.id ? 'chip-on' : 'chip'}
            >
              {d.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="eyebrow text-ink-3 mb-3">Time</legend>
        <div className="flex flex-wrap gap-2">
          {TIME_FILTERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTime(time === t.id ? null : t.id)}
              aria-pressed={time === t.id}
              className={time === t.id ? 'chip-on' : 'chip'}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="page">
      {/* Header */}
      <header className="pt-10 sm:pt-14 pb-8 max-w-[62ch]">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-[12.5px] text-ink-3">
            <li>
              <button onClick={() => navigate('home')} className="hover:text-clay-600 transition-colors">
                Home
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-2 dark:text-paper-3 font-medium">{heading}</li>
          </ol>
        </nav>
        <h1 className="font-display text-[clamp(30px,5vw,48px)] leading-[1.06] font-600">{heading}</h1>
        <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.65] text-ink-2 dark:text-paper-3">{intro}</p>
      </header>

      {/* Controls */}
      <div className="sticky top-[64px] sm:top-[76px] z-20 -mx-5 sm:-mx-8 px-5 sm:px-8 py-3 bg-paper/92 dark:bg-night/92 backdrop-blur-xl border-y hairline">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search recipes or ingredients"
              aria-label="Search within recipes"
              className="w-full h-10 pl-10 pr-9 rounded-full bg-white dark:bg-night-2 border hairline text-[14px] placeholder:text-ink-3 focus:outline-none focus:border-clay-400 transition-colors"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 grid place-items-center rounded-full bg-paper-2 dark:bg-night-3 text-ink-3"
              >
                <X size={11} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSheet(true)}
            className="lg:hidden chip h-10 relative"
            aria-label="Open filters"
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            Filters
            {activeCount > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-clay-500 text-ink text-[10px] font-bold">
                {activeCount}
              </span>
            )}
          </button>

          <div className="relative ml-auto shrink-0">
            <label htmlFor="sort" className="sr-only">
              Sort recipes
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortId)}
              className="appearance-none h-10 pl-3.5 pr-9 rounded-full bg-white dark:bg-night-2 border hairline text-[13px] font-semibold text-ink-2 dark:text-paper-3 focus:outline-none focus:border-clay-400 cursor-pointer"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="grid lg:grid-cols-[240px_1fr] gap-10 lg:gap-12 pt-8 pb-16">
        {/* Desktop filters */}
        <aside className="hidden lg:block">
          <div className="sticky top-[150px]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-[19px] font-600">Filters</h2>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="text-[12.5px] font-semibold text-clay-600 dark:text-clay-400 hover:underline underline-offset-4"
                >
                  Clear
                </button>
              )}
            </div>
            <Filters />
          </div>
        </aside>

        <div>
          <p className="text-[13px] text-ink-3 mb-6 tabular-nums" aria-live="polite">
            {loading ? 'Loading recipes…' : `${results.length} ${results.length === 1 ? 'recipe' : 'recipes'}`}
          </p>

          {catalogStatus === 'error' && (
            <div className="mb-8 p-4 rounded-2xl border hairline surface flex flex-wrap items-center gap-3">
              <p className="text-[13.5px] text-ink-2 dark:text-paper-3 flex-1">
                {catalogError} Our own tested recipes are still here.
              </p>
              <button type="button" onClick={loadRecipeCatalog} className="btn-outline h-9 text-[13px]">
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-9">
              {Array.from({ length: 6 }).map((_, i) => (
                <RecipeCardSkeleton key={i} />
              ))}
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-9 sm:gap-y-10">
                {shown.map((r, i) => (
                  <RecipeCard key={r.id} recipe={r} index={i} />
                ))}
              </div>

              {shown.length < results.length && (
                <div className="pt-12 flex flex-col items-center gap-3">
                  <button type="button" onClick={() => setVisible((v) => v + PAGE)} className="btn-outline">
                    Load more recipes
                  </button>
                  <span className="text-[12.5px] text-ink-3 tabular-nums">
                    Showing {shown.length} of {results.length}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="py-20 text-center max-w-sm mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-paper-2 dark:bg-night-2 grid place-items-center mx-auto mb-4 text-ink-3">
                <Search size={22} aria-hidden="true" />
              </div>
              <p className="font-display text-[21px] font-600 mb-2">No recipes found</p>
              <p className="text-[14px] leading-relaxed text-ink-3 mb-6">
                Try a different ingredient, cuisine, or recipe name.
              </p>
              <button type="button" onClick={reset} className="btn-outline">
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      {sheet && (
        <div className="lg:hidden fixed inset-0 z-[60] fade" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto bg-paper dark:bg-night rounded-t-2xl sheet-up">
            <div className="sticky top-0 bg-paper dark:bg-night px-5 pt-5 pb-3 flex items-center justify-between border-b hairline">
              <h2 className="font-display text-[21px] font-600">Filters</h2>
              <button
                type="button"
                onClick={() => setSheet(false)}
                aria-label="Close filters"
                className="w-10 h-10 grid place-items-center rounded-full hover:bg-paper-2 dark:hover:bg-night-2"
              >
                <X size={18} />
              </button>
            </div>
            <div className="px-5 py-6">
              <Filters />
            </div>
            <div className="sticky bottom-0 bg-paper dark:bg-night px-5 py-4 border-t hairline flex gap-3">
              <button type="button" onClick={reset} className="btn-outline flex-1">
                Clear
              </button>
              <button type="button" onClick={() => setSheet(false)} className="btn-primary flex-1">
                Show {results.length} recipes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
