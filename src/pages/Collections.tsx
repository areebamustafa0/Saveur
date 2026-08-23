import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { collections } from '../data/catalog';
import { ArrowRight } from 'lucide-react';

export default function Collections() {
  const { recipes, navigate } = useStore();

  const withCounts = useMemo(
    () =>
      collections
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
            <li className="text-ink-2 dark:text-paper-3 font-medium">Collections</li>
          </ol>
        </nav>
        <h1 className="font-display text-[clamp(30px,5vw,48px)] leading-[1.06] font-600">Collections</h1>
        <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.65] text-ink-2 dark:text-paper-3">
          Recipes grouped the way people actually cook — by the occasion, the mood, or the amount of
          time on the clock.
        </p>
      </header>

      <div className="space-y-5 pb-16">
        {withCounts.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => navigate('recipes', `col:${c.id}`)}
            className="group w-full text-left rise focus-visible:outline-none"
            style={{ animationDelay: `${Math.min(i, 6) * 45}ms` }}
          >
            <div className="grid sm:grid-cols-[280px_1fr] gap-5 sm:gap-7 items-center p-4 sm:p-5 rounded-2xl border hairline surface transition-all duration-300 group-hover:border-clay-400">
              <div className="relative aspect-[16/10] sm:aspect-[4/3] overflow-hidden rounded-xl bg-paper-2 dark:bg-night-3">
                <img
                  src={c.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </div>

              <div className="sm:pr-4">
                <p className="eyebrow text-clay-600 dark:text-clay-400 mb-2 tabular-nums">
                  {c.count} {c.count === 1 ? 'recipe' : 'recipes'}
                </p>
                <h2 className="font-display text-[24px] sm:text-[27px] leading-[1.15] font-600">{c.title}</h2>
                <p className="mt-2.5 text-[14.5px] leading-[1.65] text-ink-2 dark:text-paper-3 max-w-[52ch]">
                  {c.blurb}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-semibold text-clay-600 dark:text-clay-400">
                  View collection
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
