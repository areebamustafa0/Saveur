import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import RecipeCard, { RecipeCardSkeleton } from '../components/RecipeCard';
import {
  categories,
  DIET_FILTERS,
  TIME_FILTERS,
  searchRecipes,
  sortRecipes,
  SortId,
  SORTS,
} from '../data/catalog';
import { Search, SlidersHorizontal, RotateCcw, ChevronDown, Sparkles } from 'lucide-react';

const CUISINES = ['Pakistani', 'Italian', 'Asian', 'Mediterranean', 'Continental', 'International'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export default function Discover() {
  const { recipes, navigate, catalogStatus } = useStore();

  const [q, setQ] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDiet, setSelectedDiet] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [minRating, setMinRating] = useState<number | null>(null);
  const [sort, setSort] = useState<SortId>('featured');
  const [visible, setVisible] = useState(12);

  const resetAll = () => {
    setQ('');
    setSelectedCuisine(null);
    setSelectedCategory(null);
    setSelectedDiet(null);
    setSelectedTime(null);
    setSelectedDifficulty(null);
    setMinRating(null);
    setSort('featured');
    setVisible(12);
  };

  const activeFiltersCount = [
    selectedCuisine,
    selectedCategory,
    selectedDiet,
    selectedTime,
    selectedDifficulty,
    minRating,
  ].filter(Boolean).length;

  const results = useMemo(() => {
    let list = recipes;
    if (selectedCuisine) list = list.filter((r) => r.cuisine === selectedCuisine);
    if (selectedCategory) {
      const catObj = categories.find((c) => c.id === selectedCategory);
      if (catObj) list = list.filter(catObj.match);
    }
    if (selectedDiet) {
      const dietObj = DIET_FILTERS.find((d) => d.id === selectedDiet);
      if (dietObj) list = list.filter(dietObj.match);
    }
    if (selectedTime) {
      const timeObj = TIME_FILTERS.find((t) => t.id === selectedTime);
      if (timeObj) list = list.filter(timeObj.match);
    }
    if (selectedDifficulty) list = list.filter((r) => r.difficulty === selectedDifficulty);
    if (minRating) list = list.filter((r) => r.ratings >= minRating);

    list = searchRecipes(list, q);
    return sortRecipes(list, sort);
  }, [
    recipes,
    selectedCuisine,
    selectedCategory,
    selectedDiet,
    selectedTime,
    selectedDifficulty,
    minRating,
    q,
    sort,
  ]);

  const shown = results.slice(0, visible);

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
            <li className="text-ink-2 dark:text-paper-3 font-medium">Discover</li>
          </ol>
        </nav>

        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="eyebrow text-clay-600 dark:text-clay-400 mb-2">Recipe Search Engine</p>
            <h1 className="font-display text-[clamp(30px,5vw,46px)] leading-[1.06] font-600">
              Advanced Discovery
            </h1>
            <p className="mt-2 text-[15px] text-ink-2 dark:text-paper-3 max-w-[54ch]">
              Explore recipes by ingredient, diet, cook time, cuisine or chef rating.
            </p>
          </div>

          {activeFiltersCount > 0 && (
            <button type="button" onClick={resetAll} className="btn-outline">
              <RotateCcw size={14} /> Reset ({activeFiltersCount}) Filters
            </button>
          )}
        </div>
      </header>

      {/* Main Search Bar */}
      <div className="py-6">
        <div className="relative max-w-2xl">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by ingredient, dish name, or flavor..."
            className="w-full h-12 pl-12 pr-4 rounded-2xl border hairline bg-white dark:bg-night-2 text-[15px] focus:outline-none focus:border-clay-400"
          />
        </div>
      </div>

      {/* Filter Control Panels */}
      <div className="p-6 rounded-3xl surface border hairline lift-soft mb-10 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b hairline">
          <span className="font-display text-[18px] font-600 flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-clay-500" /> Filter Criteria
          </span>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortId)}
              className="appearance-none h-9 pl-3.5 pr-8 rounded-full border hairline bg-paper dark:bg-night-2 text-[12.5px] font-semibold text-ink dark:text-paper focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" />
          </div>
        </div>

        {/* Cuisine Filter */}
        <div>
          <span className="eyebrow text-ink-3 block mb-2">Cuisine</span>
          <div className="flex flex-wrap gap-2">
            {CUISINES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCuisine(selectedCuisine === c ? null : c)}
                className={selectedCuisine === c ? 'chip-on' : 'chip'}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Dietary */}
        <div>
          <span className="eyebrow text-ink-3 block mb-2">Dietary</span>
          <div className="flex flex-wrap gap-2">
            {DIET_FILTERS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDiet(selectedDiet === d.id ? null : d.id)}
                className={selectedDiet === d.id ? 'chip-on' : 'chip'}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Time & Difficulty */}
        <div className="grid sm:grid-cols-2 gap-6 pt-2">
          <div>
            <span className="eyebrow text-ink-3 block mb-2">Max Cook Time</span>
            <div className="flex flex-wrap gap-2">
              {TIME_FILTERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTime(selectedTime === t.id ? null : t.id)}
                  className={selectedTime === t.id ? 'chip-on' : 'chip'}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="eyebrow text-ink-3 block mb-2">Difficulty</span>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDifficulty(selectedDifficulty === d ? null : d)}
                  className={selectedDifficulty === d ? 'chip-on' : 'chip'}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div>
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="section-title">
            {results.length} {results.length === 1 ? 'Recipe' : 'Recipes'} Found
          </h2>
        </div>

        {catalogStatus === 'loading' && recipes.length < 10 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <RecipeCardSkeleton key={i} />
            ))}
          </div>
        ) : results.length > 0 ? (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
              {shown.map((r, i) => (
                <RecipeCard key={r.id} recipe={r} index={i} />
              ))}
            </div>

            {shown.length < results.length && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisible((v) => v + 12)}
                  className="btn-outline"
                >
                  Load More Recipes
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="py-20 text-center max-w-sm mx-auto surface rounded-3xl border hairline p-8">
            <Sparkles size={28} className="mx-auto text-ink-3 mb-3" />
            <h3 className="font-display text-[20px] font-600 mb-2">No matching recipes</h3>
            <p className="text-[13.5px] text-ink-3 mb-6">
              Try resetting your filters or adjusting your search term.
            </p>
            <button type="button" onClick={resetAll} className="btn-primary">
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
