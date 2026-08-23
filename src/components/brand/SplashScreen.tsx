import { SaveurMark } from './SaveurMark';

/**
 * Brief branded launch. Shown only on first paint and dismissed as soon as
 * the catalog is ready (capped at ~900ms) so it never becomes a tax on
 * returning visitors.
 */
export default function SplashScreen({ leaving }: { leaving: boolean }) {
  return (
    <div
      role="status"
      aria-label="Loading Saveur"
      className={`fixed inset-0 z-[100] grid place-items-center bg-paper dark:bg-night transition-opacity duration-400 ${
        leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <div className="splash-mark">
          <SaveurMark size={64} className="rounded-2xl" />
        </div>

        <p className="splash-word font-display text-[30px] font-600 tracking-tight mt-5">
          Saveur
        </p>

        <p className="splash-tag text-[13.5px] text-ink-3 mt-1.5">
          Recipes worth cooking
        </p>

        {/* Slow-filling hairline rather than a generic spinner */}
        <div className="splash-bar mt-8 h-px w-28 overflow-hidden bg-paper-3 dark:bg-night-3">
          <span className="block h-full w-full origin-left bg-clay-500" />
        </div>
      </div>
    </div>
  );
}
