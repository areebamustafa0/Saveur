import { useStore } from '../store/useStore';
import { categories, srcSetFor } from '../data/catalog';

/**
 * Circular category browser — the fastest route into the catalogue when a
 * reader knows the shape of what they want but not the dish.
 */
export default function CategoryStrip() {
  const { recipes, navigate } = useStore();

  const withCounts = categories
    .map((c) => ({ ...c, count: recipes.filter(c.match).length }))
    .filter((c) => c.count > 0);

  if (withCounts.length === 0) return null;

  return (
    <section aria-labelledby="browse-cat">
      <h2 id="browse-cat" className="section-title mb-6">
        Browse by category
      </h2>

      {/* Bleeds to the viewport edge on mobile so the row reads as swipeable */}
      <div className="no-scrollbar -mx-5 sm:-mx-8 px-5 sm:px-8 overflow-x-auto">
        <ul className="flex gap-4 sm:gap-5 pb-1">
          {withCounts.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => navigate('recipes', `cat:${c.id}`)}
                className="group flex flex-col items-center gap-2 w-[76px] sm:w-[86px] focus-visible:outline-none"
              >
                <span className="relative block w-[64px] h-[64px] sm:w-[72px] sm:h-[72px] rounded-full overflow-hidden bg-paper-2 dark:bg-night-2 ring-1 ring-paper-3 dark:ring-night-3 transition-all duration-300 group-hover:ring-2 group-hover:ring-clay-500">
                  <img
                    src={c.image}
                    srcSet={srcSetFor(c.image, [200, 300])}
                    sizes="96px"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.08]"
                  />
                </span>

                <span className="text-[13px] font-semibold leading-tight text-center text-ink dark:text-paper group-hover:text-clay-600 dark:group-hover:text-clay-400 transition-colors">
                  {c.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
