import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import RecipeCard, {
  RecipeCardSkeleton,
  FeaturedRecipeCard,
  CompactRecipeCard,
} from '../components/RecipeCard';
import CategoryStrip from '../components/CategoryStrip';
import Carousel from '../components/Carousel';
import { featured, hasTiming, sortRecipes } from '../data/catalog';
import { ArrowRight, Search } from 'lucide-react';

/** Section heading with an optional "see all" affordance. */
function SectionHead({
  title,
  intro,
  actionLabel,
  onAction,
}: {
  title: string;
  intro?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-end justify-between gap-6 mb-6">
      <div className="max-w-[52ch]">
        <h2 className="section-title">{title}</h2>
        {intro && <p className="mt-1.5 text-[14px] leading-[1.6] text-ink-3">{intro}</p>}
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-clay-600 dark:text-clay-400 shrink-0 group focus-visible:outline-none"
        >
          <span className="hidden sm:inline">{actionLabel}</span>
          <span className="sm:hidden">See all</span>
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

const MOOD_CHIPS = [
  { label: 'Quick & Easy', param: 'col:thirty' },
  { label: 'Under 30 min', param: 'cat:quick' },
  { label: 'Vegetarian', param: 'cat:vegetarian' },
  { label: 'Chicken', param: 'cat:chicken' },
  { label: 'Dessert', param: 'cat:dessert' },
];

export default function Home() {
  const { recipes, navigate, setSearchOpen, userProfile, recentlyViewedIds } = useStore();

  const loading = recipes.length === 0;

  /** Matches the reader's saved cuisine preferences. */
  const personalized = useMemo(() => {
    const favs = userProfile.favoriteCuisines.map((c) => c.toLowerCase());
    return recipes
      .filter((r) => favs.some((f) => r.cuisine.toLowerCase().includes(f)))
      .slice(0, 4);
  }, [recipes, userProfile]);

  const quick = useMemo(
    () => recipes.filter((r) => hasTiming(r) && r.cookingTime <= 30).slice(0, 10),
    [recipes]
  );
  const popular = useMemo(() => sortRecipes(recipes, 'popular').slice(0, 6), [recipes]);

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => recipes.find((r) => r.id === id))
        .filter((r): r is (typeof recipes)[0] => Boolean(r))
        .slice(0, 8),
    [recentlyViewedIds, recipes]
  );

  return (
    <div className="page">
      {/* ───── Hero: identity, then an action ───── */}
      <section className="pt-6 sm:pt-8 pb-8" aria-labelledby="value-prop">
        <div className="max-w-[54ch] rise">
          <p className="eyebrow text-clay-600 dark:text-clay-400 mb-4">Saveur</p>

          <h1
            id="value-prop"
            className="font-display text-[clamp(32px,5vw,52px)] leading-[1.05] font-600 tracking-tight"
          >
            Recipes worth cooking.
          </h1>

          <p className="mt-4 text-[16.5px] sm:text-[17.5px] leading-[1.6] text-ink-2 dark:text-paper-3">
            Discover recipes based on what you&rsquo;re craving, what you have, or how much time
            you&rsquo;ve got.
          </p>

          {/* Search as the primary action */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="mt-7 w-full max-w-md flex items-center gap-3 px-4 py-3.5 rounded-xl surface border hairline text-left text-ink-3 hover:border-clay-500 transition-colors group"
          >
            <Search size={18} className="shrink-0 group-hover:text-clay-600 transition-colors" />
            <span className="flex-1 text-[15px]">Search recipes, ingredients, cuisines…</span>
            <kbd className="hidden sm:grid place-items-center h-6 px-2 rounded border hairline text-[11px] font-semibold">
              /
            </kbd>
          </button>

          <div className="mt-4 flex flex-wrap gap-2">
            {MOOD_CHIPS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => navigate('recipes', s.param)}
                className="chip h-9"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Category circles ───── */}
      <section className="py-10 border-t hairline">
        <CategoryStrip />
      </section>

      {/* ───── Recommended: one hero + supporting row ───── */}
      <section className="py-8 sm:py-10 border-t hairline" aria-labelledby="recommended">
        <SectionHead
          title="Recommended for you"
          intro={`Chosen around ${userProfile.favoriteCuisines.slice(0, 2).join(' and ')}.`}
          actionLabel="Adjust preferences"
          onAction={() => navigate('profile')}
        />

        {loading ? (
          <div className="skeleton aspect-[2/1] rounded-2xl" />
        ) : (
          <>
            <FeaturedRecipeCard recipe={personalized[0] ?? featured} />

            {personalized.length > 1 && (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-8">
                {personalized.slice(1, 4).map((r, i) => (
                  <RecipeCard key={r.id} recipe={r} index={i} showDescription={false} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* ───── Quick tonight: horizontal ───── */}
      {quick.length > 0 && (
        <section className="py-8 sm:py-10 border-t hairline" aria-labelledby="quick">
          <SectionHead
            title="Quick tonight"
            intro="On the table in half an hour or less."
            actionLabel="All quick recipes"
            onAction={() => navigate('recipes', 'col:thirty')}
          />
          <Carousel label="Quick recipes">
            {quick.map((r) => (
              <CompactRecipeCard key={r.id} recipe={r} />
            ))}
          </Carousel>
        </section>
      )}

      {/* ───── Popular: the grid ───── */}
      <section className="py-8 sm:py-10 border-t hairline" aria-labelledby="popular">
        <SectionHead
          title="Popular this week"
          intro="What people are actually cooking."
          actionLabel="See all recipes"
          onAction={() => navigate('recipes')}
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-7">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <RecipeCardSkeleton key={i} />)
            : popular.map((r, i) => <RecipeCard key={r.id} recipe={r} index={i} />)}
        </div>
      </section>

      {/* ───── Recently viewed ───── */}
      {recentlyViewed.length > 0 && (
        <section className="py-8 sm:py-10 border-t hairline" aria-label="Recently viewed">
          <SectionHead title="Pick up where you left off" />
          <Carousel label="Recently viewed">
            {recentlyViewed.map((r) => (
              <CompactRecipeCard key={r.id} recipe={r} />
            ))}
          </Carousel>
        </section>
      )}
    </div>
  );
}
