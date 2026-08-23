import { useStore } from '../store/useStore';
import RecipeCard from '../components/RecipeCard';
import { Bookmark } from 'lucide-react';

export default function Saved() {
  const { recipes, navigate } = useStore();
  const saved = recipes.filter((r) => r.liked);

  return (
    <div className="page pb-16">
      <header className="pt-10 sm:pt-14 pb-8 max-w-[62ch]">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-[12.5px] text-ink-3">
            <li>
              <button onClick={() => navigate('home')} className="hover:text-clay-600 transition-colors">
                Home
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-2 dark:text-paper-3 font-medium">Saved</li>
          </ol>
        </nav>

        <p className="eyebrow text-clay-600 dark:text-clay-400 mb-3">Your collection</p>
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <h1 className="font-display text-[clamp(30px,5vw,46px)] leading-[1.06] font-600">Saved recipes</h1>
          {saved.length > 0 && (
            <span className="text-[13px] text-ink-3 tabular-nums pb-2">
              {saved.length} {saved.length === 1 ? 'recipe' : 'recipes'}
            </span>
          )}
        </div>
        <p className="mt-4 text-[15.5px] leading-[1.65] text-ink-2 dark:text-paper-3">
          Everything you have bookmarked, kept on this device and ready when you are.
        </p>
      </header>

      {saved.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-9 sm:gap-y-10">
          {saved.map((r, i) => (
            <RecipeCard key={r.id} recipe={r} index={i} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center max-w-sm mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-paper-2 dark:bg-night-2 grid place-items-center mx-auto mb-4 text-ink-3">
            <Bookmark size={22} aria-hidden="true" />
          </div>
          <p className="font-display text-[23px] leading-tight font-600 mb-2">No saved recipes yet</p>
          <p className="text-[14.5px] leading-relaxed text-ink-3 mb-7">
            Save recipes you love and they&rsquo;ll appear here.
          </p>
          <button type="button" onClick={() => navigate('recipes')} className="btn-primary">
            Explore recipes
          </button>
        </div>
      )}
    </div>
  );
}
