import { useStore } from '../store/useStore';
import { Home, Compass, Search, Heart } from 'lucide-react';

/**
 * Mobile app shell. Stays available while browsing so the core journey —
 * discover, search, save, cook — is always one tap away.
 */
export default function MobileTabBar() {
  const { activeTab, navigate, setSearchOpen, recipes } = useStore();
  const savedCount = recipes.filter((r) => r.liked).length;

  const tabs: {
    id: string;
    label: string;
    icon: typeof Home;
    onSelect: () => void;
    active: boolean;
    badge?: number;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      onSelect: () => navigate('home'),
      active: activeTab === 'home',
    },
    {
      id: 'discover',
      label: 'Explore',
      icon: Compass,
      onSelect: () => navigate('discover'),
      active: activeTab === 'discover' || activeTab === 'categories' || activeTab === 'collections',
    },
    {
      id: 'search',
      label: 'Search',
      icon: Search,
      onSelect: () => setSearchOpen(true),
      active: false,
    },
    {
      id: 'saved',
      label: 'Saved',
      icon: Heart,
      onSelect: () => navigate('saved'),
      active: activeTab === 'saved',
      badge: savedCount,
    },
  ];

  return (
    <nav
      aria-label="Main"
      className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-paper/95 dark:bg-night/95 backdrop-blur-xl border-t hairline pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex items-stretch">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <li key={t.id} className="flex-1">
              <button
                type="button"
                onClick={t.onSelect}
                aria-current={t.active ? 'page' : undefined}
                className={`relative w-full h-14 flex flex-col items-center justify-center gap-1 transition-colors ${
                  t.active ? 'text-clay-600 dark:text-clay-400' : 'text-ink-3'
                }`}
              >
                <span className="relative">
                  <Icon
                    size={20}
                    className={t.active ? 'fill-clay-500/15' : ''}
                    aria-hidden="true"
                  />
                  {t.badge ? (
                    <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 grid place-items-center rounded-full bg-clay-500 text-ink text-[9.5px] font-bold tabular-nums">
                      {t.badge > 9 ? '9+' : t.badge}
                    </span>
                  ) : null}
                </span>
                <span className="text-[10.5px] font-medium leading-none">{t.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
