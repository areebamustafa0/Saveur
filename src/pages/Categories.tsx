import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { categories } from '../data/catalog';
import { ArrowRight } from 'lucide-react';

export default function Categories() {
  const { recipes, navigate } = useStore();

  const withCounts = useMemo(
    () =>
      categories
        .map((c) => ({ ...c, count: recipes.filter(c.match).length }))
        .filter((c) => c.count > 0),
    [recipes]
  );

  return (
    <div className="page">
      <header className="pt-10 sm:pt-14 pb-10 max-w-[62ch]">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-[12.5px] text-ink-3">
            <li>
              <button onClick={() => navigate('home')} className="hover:text-clay-600 transition-colors">
                Home
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-2 dark:text-paper-3 font-medium">Categories</li>
          </ol>
        </nav>
        <h1 className="font-display text-[clamp(30px,5vw,48px)] leading-[1.06] font-600">
          Browse by category
        </h1>
        <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.65] text-ink-2 dark:text-paper-3">
          Start with the ingredient, the course, or the amount of time you have. Every category below
          has recipes ready to cook.
        </p>
      </header>

      {withCounts.length === 0 ? (
        <div className="py-20 text-center max-w-sm mx-auto">
          <p className="font-display text-[21px] font-600 mb-2">Categories are loading</p>
          <p className="text-[14px] text-ink-3">Give it a moment while we bring in the recipe library.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-16">
          {withCounts.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate('recipes', `cat:${c.id}`)}
              className="group text-left rise focus-visible:outline-none"
              style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-paper-2 dark:bg-night-2 transition-shadow duration-300 group-hover:lift-card">
                <img
                  src={c.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-[21px] font-600 text-paper leading-tight">{c.label}</h2>
                    <p className="text-[12px] text-paper/75 tabular-nums mt-0.5">
                      {c.count} {c.count === 1 ? 'recipe' : 'recipes'}
                    </p>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-white/95 grid place-items-center text-ink shrink-0 transition-transform group-hover:translate-x-0.5">
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[13.5px] leading-[1.6] text-ink-3">{c.blurb}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
