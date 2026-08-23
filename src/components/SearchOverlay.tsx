import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../store/useStore';
import { searchRecipes, sortRecipes, categories } from '../data/catalog';
import { Search, X, CornerDownLeft, Clock, Layers } from 'lucide-react';

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen, recipes, setSelectedRecipe, navigate } = useStore();
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    setQ('');
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      document.body.style.overflow = '';
    };
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  const results = useMemo(() => {
    if (!q.trim()) return [];
    return sortRecipes(searchRecipes(recipes, q), 'featured').slice(0, 6);
  }, [q, recipes]);

  /* Matching cuisines and categories, so a query like "thai" offers a whole
     collection rather than only the handful of recipes named after it. */
  const topicMatches = useMemo(() => {
    const term = q.toLowerCase().trim();
    if (!term) return [];
    const seen = new Set<string>();
    const out: { label: string; kind: string; count: number; param: string }[] = [];

    categories.forEach((c) => {
      if (c.label.toLowerCase().includes(term) && !seen.has(c.label)) {
        seen.add(c.label);
        out.push({
          label: c.label,
          kind: 'Category',
          count: recipes.filter(c.match).length,
          param: `cat:${c.id}`,
        });
      }
    });

    [...new Set(recipes.map((r) => r.cuisine))].forEach((cu) => {
      if (cu.toLowerCase().includes(term) && !seen.has(cu)) {
        seen.add(cu);
        out.push({
          label: cu,
          kind: 'Cuisine',
          count: recipes.filter((r) => r.cuisine === cu).length,
          param: '',
        });
      }
    });

    return out.filter((t) => t.count > 0).slice(0, 3);
  }, [q, recipes]);

  const suggestions = useMemo(() => categories.slice(0, 6), []);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] fade" role="dialog" aria-modal="true" aria-label="Search recipes">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[3px]" onClick={() => setSearchOpen(false)} />

      <div className="relative mx-auto mt-[8vh] w-[min(680px,92vw)] rounded-2xl surface border hairline lift-hi overflow-hidden sheet-up">
        {/* Input */}
        <div className="flex items-center gap-3 px-4 sm:px-5 border-b hairline">
          <Search size={18} className="text-ink-3 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results[0]) {
                setSelectedRecipe(results[0]);
                setSearchOpen(false);
              }
            }}
            placeholder="Search by recipe, ingredient or cuisine…"
            aria-label="Search recipes"
            className="flex-1 h-14 bg-transparent text-[16px] text-ink dark:text-paper placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="w-8 h-8 grid place-items-center rounded-full text-ink-3 hover:bg-paper-2 dark:hover:bg-night-3 transition-colors shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto">
          {/* Suggestions */}
          {!q.trim() && (
            <div className="p-4 sm:p-5">
              <p className="eyebrow text-ink-3 mb-3">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setQ(c.label)}
                    className="chip h-8 text-[12.5px]"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching cuisines & categories */}
          {topicMatches.length > 0 && (
            <div className="p-2 pb-0">
              <p className="eyebrow text-ink-3 px-2.5 pt-2 pb-1.5">Browse</p>
              {topicMatches.map((t) => (
                <button
                  key={`${t.kind}-${t.label}`}
                  type="button"
                  onClick={() => {
                    if (t.param) navigate('recipes', t.param);
                    else navigate('recipes');
                    setSearchOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl text-left hover:bg-paper-2 dark:hover:bg-night-3 transition-colors"
                >
                  <span className="w-9 h-9 rounded-lg bg-clay-500/10 text-clay-600 dark:text-clay-400 grid place-items-center shrink-0">
                    <Layers size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold">{t.label}</span>
                    <span className="text-[12px] text-ink-3 tabular-nums">
                      {t.kind} · {t.count} {t.count === 1 ? 'recipe' : 'recipes'}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Results */}
          {q.trim() && results.length > 0 && (
            <ul className="p-2">
              {topicMatches.length > 0 && (
                <li className="eyebrow text-ink-3 px-2.5 pt-2 pb-1.5">Recipes</li>
              )}
              {results.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecipe(r);
                      setSearchOpen(false);
                    }}
                    className="w-full flex items-center gap-3.5 p-2.5 rounded-xl text-left hover:bg-paper-2 dark:hover:bg-night-3 transition-colors"
                  >
                    <img
                      src={r.image}
                      alt=""
                      loading="lazy"
                      className="w-14 h-14 rounded-lg object-cover shrink-0 bg-paper-2 dark:bg-night-3"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[16px] font-600 clamp-1">{r.title}</span>
                      <span className="mt-0.5 flex items-center gap-2 text-[12px] text-ink-3">
                        <span>{r.category}</span>
                        {r.cookingTime > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock size={10} aria-hidden="true" />
                              {r.cookingTime} min
                            </span>
                          </>
                        )}
                      </span>
                    </span>
                    <CornerDownLeft size={14} className="text-ink-3 shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Empty */}
          {q.trim() && results.length === 0 && topicMatches.length === 0 && (
            <div className="px-5 py-12 text-center">
              <p className="font-display text-[19px] font-600 mb-1.5">No recipes found</p>
              <p className="text-[13.5px] text-ink-3 mb-5">
                Try a different ingredient, cuisine, or recipe name.
              </p>
              <button type="button" onClick={() => setQ('')} className="btn-outline h-9 text-[13px]">
                Clear search
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {q.trim() && results.length > 0 && (
          <div className="px-4 sm:px-5 py-3 border-t hairline">
            <button
              type="button"
              onClick={() => {
                navigate('recipes');
                setSearchOpen(false);
              }}
              className="text-[13px] font-semibold text-clay-600 dark:text-clay-400 hover:underline underline-offset-4"
            >
              Browse all recipes →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
