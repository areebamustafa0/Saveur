import { useState, useEffect } from 'react';
import { useStore, RouteName } from '../store/useStore';
import { Search, Menu, X, Sun, Moon, Monitor, Heart } from 'lucide-react';
import { SaveurLockup } from './brand/SaveurMark';

const NAV: { id: RouteName; label: string }[] = [
  { id: 'recipes', label: 'Recipes' },
  { id: 'discover', label: 'Explore' },
  { id: 'collections', label: 'Collections' },
];

const MOBILE_NAV: { id: RouteName; label: string }[] = [
  { id: 'recipes', label: 'Recipes' },
  { id: 'discover', label: 'Explore' },
  { id: 'categories', label: 'Categories' },
  { id: 'collections', label: 'Collections' },
  { id: 'saved', label: 'Saved' },
  { id: 'meal-planner', label: 'Meal Planner' },
  { id: 'grocery', label: 'Shopping List' },
  { id: 'about', label: 'About' },
];

export default function Header() {
  const { activeTab, navigate, setSearchOpen, theme, setTheme, toggleTheme, recipes } = useStore();
  const savedCount = recipes.filter((r) => r.liked).length;

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  /* Reflect what is actually rendered, which may differ from the stored
     preference when it is set to follow the system. */
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  useEffect(() => {
    const sync = () => setIsDark(document.documentElement.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  const go = (tab: RouteName) => {
    navigate(tab);
    setMenuOpen(false);
  };

  return (
    <>
      <header
        className={`no-print sticky top-0 z-40 bg-paper/92 dark:bg-night/92 backdrop-blur-xl transition-shadow duration-300 ${
          scrolled
            ? 'shadow-[0_1px_0_var(--color-paper-3)] dark:shadow-[0_1px_0_var(--color-night-3)]'
            : ''
        }`}
      >
        <div className="page h-[52px] flex items-center">
          {/* Logo */}
          <a
            href="#main"
            onClick={(e) => {
              e.preventDefault();
              go('home');
            }}
            className="flex items-center shrink-0 group mr-7"
            aria-label="Saveur home"
          >
            <SaveurLockup
              size={30}
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </a>

          {/* Desktop nav */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            {NAV.map((t) => {
              const on = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => go(t.id)}
                  aria-current={on ? 'page' : undefined}
                  className={`relative py-1.5 text-[15px] font-semibold transition-colors duration-200 ${
                    on ? 'text-ink dark:text-paper' : 'text-ink-2 dark:text-paper-3 hover:text-ink dark:hover:text-paper'
                  }`}
                >
                  {t.label}
                  {on && <span className="absolute inset-x-0 -bottom-px h-[2px] bg-clay-500 rounded-full" />}
                </button>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-1 ml-auto">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search recipes"
              className="w-10 h-10 grid place-items-center rounded-lg text-ink-3 hover:text-ink dark:hover:text-paper hover:bg-paper-2 dark:hover:bg-night-2 transition-colors"
            >
              <Search size={18} />
            </button>

            {/* Saved — desktop shortcut; mobile uses the tab bar */}
            <button
              type="button"
              onClick={() => go('saved')}
              aria-label={`Saved recipes${savedCount ? ` (${savedCount})` : ''}`}
              className="relative hidden lg:grid w-10 h-10 place-items-center rounded-lg text-ink-3 hover:text-ink dark:hover:text-paper hover:bg-paper-2 dark:hover:bg-night-2 transition-colors"
            >
              <Heart
                size={18}
                className={activeTab === 'saved' ? 'fill-clay-500 text-clay-500' : ''}
              />
              {savedCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[15px] h-[15px] px-1 grid place-items-center rounded-full bg-clay-500 text-ink text-[9.5px] font-bold tabular-nums">
                  {savedCount > 9 ? '9+' : savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-10 h-10 grid place-items-center rounded-lg text-ink-3 hover:text-ink dark:hover:text-paper hover:bg-paper-2 dark:hover:bg-night-2 transition-colors"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="lg:hidden w-10 h-10 grid place-items-center rounded-lg text-ink-3 hover:text-ink dark:hover:text-paper hover:bg-paper-2 dark:hover:bg-night-2 transition-colors"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-[60] fade" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-x-0 top-0 bg-paper dark:bg-night pb-8 sheet-up">
            <div className="page h-16 flex items-center justify-between">
              <span className="font-display text-[18px] font-600">Menu</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 grid place-items-center rounded-lg text-ink-3 hover:text-ink dark:hover:text-paper hover:bg-paper-2 dark:hover:bg-night-2 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <nav aria-label="Mobile" className="page flex flex-col">
              {MOBILE_NAV.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => go(t.id)}
                  aria-current={activeTab === t.id ? 'page' : undefined}
                  className={`py-3.5 border-b hairline text-left text-[16px] font-medium transition-colors ${
                    activeTab === t.id ? 'text-clay-600 dark:text-clay-400' : 'text-ink dark:text-paper'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>

            {/* Appearance — System / Light / Dark */}
            <div className="page pt-6">
              <p className="eyebrow text-ink-3 mb-2.5">Appearance</p>
              <div
                role="radiogroup"
                aria-label="Appearance"
                className="inline-flex p-1 rounded-lg bg-paper-2 dark:bg-night-2 border hairline"
              >
                {(
                  [
                    { id: 'system', label: 'System', icon: Monitor },
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const on = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTheme(opt.id)}
                      className={`flex items-center gap-1.5 px-3 h-9 rounded-md text-[13px] font-semibold transition-colors ${
                        on
                          ? 'bg-white dark:bg-night-3 text-ink dark:text-paper'
                          : 'text-ink-3 hover:text-ink dark:hover:text-paper'
                      }`}
                    >
                      <Icon size={14} aria-hidden="true" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
