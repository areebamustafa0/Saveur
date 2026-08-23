import { useStore, RouteName } from '../store/useStore';
import { SaveurLockup } from './brand/SaveurMark';
import { categories, collections } from '../data/catalog';
import InstallAppButton from './InstallAppButton';

export default function Footer() {
  const { navigate, setSearchOpen } = useStore();

  const browse: { label: string; go: () => void }[] = [
    { label: 'All recipes', go: () => navigate('recipes') },
    { label: 'Categories', go: () => navigate('categories') },
    { label: 'Collections', go: () => navigate('collections') },
    { label: 'Search', go: () => setSearchOpen(true) },
  ];

  const kitchen: { label: string; tab: RouteName }[] = [
    { label: 'Saved recipes', tab: 'saved' },
    { label: 'Shopping list', tab: 'grocery' },
    { label: 'About Saveur', tab: 'about' },
  ];

  return (
    <footer className="no-print border-t hairline bg-paper-2/50 dark:bg-night-2/25 mt-4">
      <div className="page py-8 pb-20 lg:pb-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div className="max-w-xs">
            <div className="mb-4">
              <SaveurLockup size={34} />
            </div>
            <p className="text-[14px] leading-relaxed text-ink-3">
              A small recipe publication for people who cook. Tested methods, honest timings, and food
              worth sitting down for.
            </p>
            <div className="mt-4">
              <InstallAppButton />
            </div>
          </div>

          {/* Browse */}
          <nav aria-label="Browse">
            <h2 className="eyebrow text-ink-3 mb-4">Browse</h2>
            <ul className="space-y-2.5">
              {browse.map((l) => (
                <li key={l.label}>
                  <button
                    type="button"
                    onClick={l.go}
                    className="text-[14px] text-ink-2 dark:text-paper-3 hover:text-clay-600 dark:hover:text-clay-400 transition-colors"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Popular categories */}
          <nav aria-label="Popular categories">
            <h2 className="eyebrow text-ink-3 mb-4">Popular</h2>
            <ul className="space-y-2.5">
              {categories.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => navigate('recipes', `cat:${c.id}`)}
                    className="text-[14px] text-ink-2 dark:text-paper-3 hover:text-clay-600 dark:hover:text-clay-400 transition-colors"
                  >
                    {c.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate('recipes', `col:${collections[0].id}`)}
                  className="text-[14px] text-ink-2 dark:text-paper-3 hover:text-clay-600 dark:hover:text-clay-400 transition-colors"
                >
                  {collections[0].title}
                </button>
              </li>
            </ul>
          </nav>

          {/* Your kitchen */}
          <nav aria-label="Your kitchen">
            <h2 className="eyebrow text-ink-3 mb-4">Your kitchen</h2>
            <ul className="space-y-2.5">
              {kitchen.map((l) => (
                <li key={l.tab}>
                  <button
                    type="button"
                    onClick={() => navigate(l.tab)}
                    className="text-[14px] text-ink-2 dark:text-paper-3 hover:text-clay-600 dark:hover:text-clay-400 transition-colors"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t hairline flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[12.5px] text-ink-3">© {new Date().getFullYear()} Saveur</p>
          <p className="text-[12.5px] text-ink-3">
            Wider recipe library courtesy of TheMealDB community.
          </p>
        </div>
      </div>
    </footer>
  );
}
