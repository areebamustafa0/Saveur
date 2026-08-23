import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Recipe } from '../types';
import { hasRating, hasTiming, isCurated, srcSetFor } from '../data/catalog';
import { Bookmark, Star, Clock, UtensilsCrossed } from 'lucide-react';

export function RecipeCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton aspect-[4/3] rounded-2xl" />
      <div className="pt-4 space-y-2.5">
        <div className="skeleton h-3 w-16 rounded-full" />
        <div className="skeleton h-5 w-4/5 rounded-md" />
        <div className="skeleton h-3.5 w-full rounded-md" />
        <div className="skeleton h-3.5 w-2/3 rounded-md" />
      </div>
    </div>
  );
}

/** Small save control shared by every card variant. */
function SaveButton({ recipe, className = '' }: { recipe: Recipe; className?: string }) {
  const { toggleLike } = useStore();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleLike(recipe.id);
      }}
      aria-pressed={recipe.liked}
      aria-label={recipe.liked ? `Remove ${recipe.title} from saved` : `Save ${recipe.title}`}
      className={`grid place-items-center rounded-full backdrop-blur-md transition-all duration-200 active:scale-90 ${
        recipe.liked
          ? 'bg-clay-500 text-ink'
          : 'bg-white/90 dark:bg-night/80 text-ink-2 dark:text-paper-3 hover:bg-white dark:hover:bg-night'
      } ${className}`}
    >
      <Bookmark
        size={15}
        className={recipe.liked ? 'fill-ink save-pop' : ''}
        aria-hidden="true"
      />
    </button>
  );
}

/**
 * FEATURED — one large editorial card that anchors a section.
 * Image does the work; metadata sits large enough to read at a glance.
 */
export function FeaturedRecipeCard({ recipe }: { recipe: Recipe }) {
  const { setSelectedRecipe } = useStore();
  const [loaded, setLoaded] = useState(false);

  return (
    <article className="group rise">
      <div
        onClick={() => setSelectedRecipe(recipe)}
        className="relative aspect-[16/10] sm:aspect-[2/1] overflow-hidden rounded-2xl bg-paper-2 dark:bg-night-2 cursor-pointer"
      >
        {!loaded && <div className="absolute inset-0 skeleton" />}
        <img
          src={recipe.image}
          srcSet={srcSetFor(recipe.image)}
          sizes="(min-width: 1024px) 1100px, 100vw"
          alt={recipe.title}
          width={1200}
          height={900}
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`w-full h-full object-cover transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.03] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />

        <SaveButton recipe={recipe} className="absolute top-4 right-4 w-10 h-10" />

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <p className="eyebrow text-clay-400 mb-2">{recipe.category}</p>
          <h3 className="font-display text-[24px] sm:text-[32px] leading-[1.1] font-600 text-paper clamp-2">
            <button type="button" onClick={() => setSelectedRecipe(recipe)} className="text-left">
              {recipe.title}
            </button>
          </h3>
          <p className="mt-2 text-[14px] leading-[1.6] text-paper/75 clamp-2 max-w-[52ch] hidden sm:block">
            {recipe.description}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] font-medium text-paper/90 tabular-nums">
            {hasRating(recipe) && (
              <span className="inline-flex items-center gap-1.5">
                <Star size={14} className="fill-clay-400 text-clay-400" aria-hidden="true" />
                {recipe.ratings}
              </span>
            )}
            {hasTiming(recipe) && (
              <>
                <span className="text-paper/40" aria-hidden="true">·</span>
                <span>{recipe.cookingTime} min</span>
              </>
            )}
            {isCurated(recipe) && (
              <>
                <span className="text-paper/40" aria-hidden="true">·</span>
                <span>{recipe.difficulty}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * COMPACT — image, title, time. Sized for carousels where the row itself
 * carries the context, so extra metadata would only add noise.
 */
export function CompactRecipeCard({ recipe }: { recipe: Recipe }) {
  const { setSelectedRecipe } = useStore();
  const [loaded, setLoaded] = useState(false);

  return (
    <article className="group w-[180px] sm:w-[210px] shrink-0 snap-start">
      <div
        onClick={() => setSelectedRecipe(recipe)}
        className="relative aspect-[4/3] overflow-hidden rounded-xl bg-paper-2 dark:bg-night-2 cursor-pointer transition-shadow duration-300 group-hover:lift-card"
      >
        {!loaded && <div className="absolute inset-0 skeleton" />}
        <img
          src={recipe.image}
          srcSet={srcSetFor(recipe.image, [300, 480, 600])}
          sizes="240px"
          alt={recipe.title}
          width={600}
          height={450}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`w-full h-full object-cover transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.05] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <SaveButton recipe={recipe} className="absolute top-2.5 right-2.5 w-8 h-8" />
      </div>

      <div className="pt-3">
        <h3 className="font-display text-[17px] leading-[1.28] font-600 clamp-2">
          <button
            type="button"
            onClick={() => setSelectedRecipe(recipe)}
            className="text-left hover:text-clay-600 dark:hover:text-clay-400 transition-colors"
          >
            {recipe.title}
          </button>
        </h3>

        {/* Always renders something — an empty metadata line reads as broken. */}
        <p className="mt-1.5 flex items-center gap-2 text-[13.5px] font-medium text-ink-3 tabular-nums">
          {hasRating(recipe) && (
            <>
              <span className="inline-flex items-center gap-1">
                <Star size={12} className="fill-clay-500 text-clay-500" aria-hidden="true" />
                {recipe.ratings}
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{hasTiming(recipe) ? `${recipe.cookingTime} min` : recipe.cuisine}</span>
        </p>
      </div>
    </article>
  );
}

export default function RecipeCard({
  recipe,
  index = 0,
  showDescription = true,
}: {
  recipe: Recipe;
  index?: number;
  showDescription?: boolean;
}) {
  const { setSelectedRecipe, toggleLike } = useStore();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const open = () => setSelectedRecipe(recipe);

  return (
    <article className="group rise" style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
      {/* Media — click target for pointer users; the title below is the accessible control */}
      <div
        onClick={open}
        className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-paper-2 dark:bg-night-2 cursor-pointer transition-shadow duration-300 group-hover:lift-card">
        {!loaded && !failed && <div className="absolute inset-0 skeleton" />}

        {failed ? (
          <div className="absolute inset-0 grid place-items-center text-ink-3">
            <UtensilsCrossed size={26} aria-hidden="true" />
          </div>
        ) : (
          <img
            src={recipe.image}
            srcSet={srcSetFor(recipe.image)}
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
            alt={recipe.title}
            width={1200}
            height={900}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.04] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Save */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleLike(recipe.id);
          }}
          aria-pressed={recipe.liked}
          aria-label={recipe.liked ? `Remove ${recipe.title} from saved` : `Save ${recipe.title}`}
          className={`absolute top-3 right-3 w-9 h-9 grid place-items-center rounded-full backdrop-blur-md transition-all duration-200 active:scale-90 ${
            recipe.liked
              ? 'bg-clay-500 text-ink'
              : 'bg-white/90 dark:bg-night/80 text-ink-2 dark:text-paper-3 hover:bg-white dark:hover:bg-night'
          }`}
        >
          <Bookmark
            size={16}
            className={recipe.liked ? 'fill-ink save-pop' : ''}
            aria-hidden="true"
          />
        </button>

        {/* Time */}
        {hasTiming(recipe) && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 dark:bg-night/90 backdrop-blur-md text-[12.5px] font-semibold text-ink dark:text-paper tabular-nums">
            <Clock size={12} className="text-clay-500" aria-hidden="true" />
            {recipe.cookingTime} min
          </span>
        )}
      </div>

      {/* Copy */}
      <div className="pt-4">
        <p className="eyebrow text-clay-600 dark:text-clay-400 mb-2">{recipe.category}</p>

        <h3 className="font-display text-[18px] sm:text-[20px] leading-[1.22] font-600">
          <button
            type="button"
            onClick={open}
            className="text-left clamp-2 hover:text-clay-600 dark:hover:text-clay-400 transition-colors focus-visible:outline-none focus-visible:underline underline-offset-4"
          >
            {recipe.title}
          </button>
        </h3>

        {showDescription && (
          <p className="mt-2 text-[13px] leading-[1.5] text-ink-3 clamp-2">{recipe.description}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13.5px] font-medium text-ink-3 tabular-nums">
          {hasRating(recipe) ? (
            <>
              <Star size={13} className="fill-clay-500 text-clay-500" aria-hidden="true" />
              <span className="font-semibold text-ink dark:text-paper">{recipe.ratings}</span>
              <span>({recipe.reviews.toLocaleString()})</span>
            </>
          ) : (
            <span>{recipe.ingredients.length} ingredients</span>
          )}

          <span className="mx-0.5 text-paper-3 dark:text-night-3" aria-hidden="true">·</span>
          <span>{recipe.cuisine}</span>

          {isCurated(recipe) && (
            <>
              <span className="mx-0.5 text-paper-3 dark:text-night-3" aria-hidden="true">·</span>
              <span>{recipe.difficulty}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
