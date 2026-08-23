import { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { hasRating, hasTiming, isCurated, totalTime } from '../data/catalog';
import {
  X, Minus, Plus, Check, Timer, Play, Pause, RotateCcw, Copy, Bookmark,
  ArrowRight, ArrowDown, ChefHat, Printer, Star, ShoppingCart, Share2, Lightbulb, Clock, Users, Calendar, ThumbsUp, MessageSquare, Send
} from 'lucide-react';
import CookMode from './CookMode';

const iso = (m?: number) => (m && m > 0 ? `PT${m}M` : undefined);

/** Format a scaled quantity intelligently (e.g. 1.5 stays 1.5, 2 becomes 2). */
const fmt = (n: number) => {
  if (Number.isInteger(n)) return `${n}`;
  return `${Math.round(n * 10) / 10}`;
};

export default function RecipeDetail() {
  const {
    selectedRecipe: r,
    setSelectedRecipe,
    toggleLike,
    recipes,
    addRecipeToGrocery,
    addMealToPlan,
    reviews,
    addReview,
    voteReviewHelpful,
    navigate,
    showToast,
  } = useStore();

  const [servings, setServings] = useState(4);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [doneSteps, setDone] = useState<number[]>([]);
  const [gotIngredients, setGot] = useState<string[]>([]);
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [added, setAdded] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [cooking, setCooking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!r) return;
    setServings(r.servings);
    setDone([]);
    setGot([]);
    setSecs(0);
    setRunning(false);
    setShared(false);
    setAdded(false);
    scrollRef.current?.scrollTo(0, 0);
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [r]);

  useEffect(() => {
    if (!running || secs <= 0) return;
    const id = setInterval(() => setSecs((s) => (s <= 1 ? (setRunning(false), 0) : s - 1)), 1000);
    return () => clearInterval(id);
  }, [running, secs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelectedRecipe(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSelectedRecipe]);

  if (!r) return null;

  const ratio = servings / r.servings;
  const scale = (n: number) => {
    const v = n * ratio;
    if (v < 1) return Math.round(v * 100) / 100;
    if (v < 10) return Math.round(v * 4) / 4;
    return Math.round(v);
  };
  const amount = (a: number, unit: string) => (a > 0 ? `${fmt(scale(a))} ${unit}`.trim() : unit);
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const jumpToRecipe = () => {
    const el = scrollRef.current?.querySelector<HTMLElement>('#recipe');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyList = () => {
    const txt = r.ingredients.map((i) => `${amount(i.amount, i.unit)} ${i.name}`.trim()).join('\n');
    navigator.clipboard?.writeText(`${r.title} — ${servings} servings\n\n${txt}`);
    setCopied(true);
    showToast('Ingredients copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const share = async () => {
    const data = { title: `${r.title} — Saveur`, text: r.description, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else await navigator.clipboard?.writeText(`${data.title}\n${data.url}`);
      setShared(true);
      showToast('Recipe link ready to share');
      setTimeout(() => setShared(false), 2200);
    } catch {
      /* dismissed by the user — nothing to report */
    }
  };

  const progress = Math.round((doneSteps.length / r.instructions.length) * 100);

  const facts = [
    ...(r.prepTime ? [['Prep', `${r.prepTime} min`]] : []),
    ...(r.cookTime ? [['Cook', `${r.cookTime} min`]] : []),
    ...(hasTiming(r) ? [['Total', `${totalTime(r)} min`]] : []),
    ['Serves', `${servings}`],
    ...(isCurated(r) ? [['Difficulty', r.difficulty]] : []),
    ...(r.calories > 0 ? [['Calories', `${Math.round(r.calories * ratio)}`]] : []),
  ];

  const related = (() => {
    const same = recipes.filter((x) => x.id !== r.id && (x.cuisine === r.cuisine || x.category === r.category));
    return (same.length ? same : recipes.filter((x) => x.id !== r.id)).slice(0, 3);
  })();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: r.title,
    description: r.description,
    ...(r.image ? { image: [r.image] } : {}),
    ...(r.chef?.name ? { author: { '@type': 'Person', name: r.chef.name } } : {}),
    recipeCategory: r.category,
    recipeCuisine: r.cuisine,
    recipeYield: `${r.servings} servings`,
    ...(iso(r.prepTime) ? { prepTime: iso(r.prepTime) } : {}),
    ...(iso(r.cookTime) ? { cookTime: iso(r.cookTime) } : {}),
    ...(iso(totalTime(r)) ? { totalTime: iso(totalTime(r)) } : {}),
    recipeIngredient: r.ingredients.map((i) => `${amount(i.amount, i.unit)} ${i.name}`.trim()),
    recipeInstructions: r.instructions.map((s) => ({
      '@type': 'HowToStep',
      name: s.title,
      text: s.description,
    })),
    ...(hasRating(r)
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: r.ratings,
            reviewCount: r.reviews,
          },
        }
      : {}),
    ...(r.calories > 0
      ? {
          nutrition: {
            '@type': 'NutritionInformation',
            servingSize: '1 serving',
            calories: `${r.calories} kcal`,
            ...(r.protein > 0 ? { proteinContent: `${r.protein} g` } : {}),
            ...(r.carbs > 0 ? { carbohydrateContent: `${r.carbs} g` } : {}),
            ...(r.fat > 0 ? { fatContent: `${r.fat} g` } : {}),
          },
        }
      : {}),
  };

  if (cooking) return <CookMode recipe={r} onClose={() => setCooking(false)} />;

  return (
    <div className="fixed inset-0 z-50 fade" role="dialog" aria-modal="true" aria-label={r.title}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="no-print absolute inset-0 bg-ink/50 backdrop-blur-[3px]" onClick={() => setSelectedRecipe(null)} />

      <div
        ref={scrollRef}
        onScroll={() => {
          const el = scrollRef.current;
          if (!el) return;
          const max = el.scrollHeight - el.clientHeight;
          setScrollPct(max > 0 ? (el.scrollTop / max) * 100 : 0);
        }}
        className="print-area absolute inset-x-0 bottom-0 top-3 sm:top-8 md:inset-6 lg:inset-x-[max(3rem,calc(50vw-560px))] lg:inset-y-8 bg-paper dark:bg-night rounded-t-2xl md:rounded-2xl overflow-y-auto lift-hi"
      >
        {/* Reading progress */}
        <div className="no-print sticky top-0 z-40 h-[3px]">
          <div className="h-full bg-clay-500 transition-[width] duration-150 ease-out" style={{ width: `${scrollPct}%` }} />
        </div>

        {/* Floating controls */}
        <div className="no-print sticky top-[3px] z-30 flex items-start justify-between px-4 sm:px-6 h-0">
          <button
            type="button"
            onClick={() => setSelectedRecipe(null)}
            aria-label="Close recipe"
            className="mt-4 w-11 h-11 grid place-items-center rounded-full bg-white/95 dark:bg-night-2/95 backdrop-blur-md text-ink dark:text-paper lift hover:scale-105 transition-transform"
          >
            <X size={18} />
          </button>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={share}
              aria-label="Share recipe"
              className="w-11 h-11 grid place-items-center rounded-full bg-white/95 dark:bg-night-2/95 backdrop-blur-md text-ink dark:text-paper lift hover:scale-105 transition-transform"
            >
              {shared ? <Check size={17} className="text-olive-500" /> : <Share2 size={16} />}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print recipe"
              className="hidden sm:grid w-11 h-11 place-items-center rounded-full bg-white/95 dark:bg-night-2/95 backdrop-blur-md text-ink dark:text-paper lift hover:scale-105 transition-transform"
            >
              <Printer size={16} />
            </button>
            <button
              type="button"
              onClick={() => toggleLike(r.id)}
              aria-pressed={r.liked}
              aria-label={r.liked ? 'Remove from saved' : 'Save recipe'}
              className={`h-11 px-4 grid place-items-center rounded-full backdrop-blur-md lift hover:scale-105 transition-all ${
                r.liked ? 'bg-clay-500 text-ink' : 'bg-white/95 dark:bg-night-2/95 text-ink dark:text-paper'
              }`}
            >
              <span className="flex items-center gap-2 text-[13px] font-semibold">
                <Bookmark size={15} className={r.liked ? 'fill-ink dark:fill-ink' : ''} aria-hidden="true" />
                {r.liked ? 'Saved' : 'Save'}
              </span>
            </button>
          </div>
        </div>

        {/* Hero */}
        <div className="relative h-[48vw] max-h-[420px] min-h-[220px]">
          <img src={r.image} alt={r.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-paper dark:from-night via-paper/20 dark:via-night/20 to-transparent" />
        </div>

        <div className="px-5 sm:px-10 lg:px-14 pb-16 -mt-12 sm:-mt-14 relative">
          {/* Header */}
          <div className="max-w-[720px]">
            <nav aria-label="Breadcrumb" className="no-print mb-4">
              <ol className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-3">
                <li>
                  <button
                    onClick={() => {
                      setSelectedRecipe(null);
                      navigate('home');
                    }}
                    className="hover:text-clay-600 transition-colors"
                  >
                    Home
                  </button>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <button
                    onClick={() => {
                      setSelectedRecipe(null);
                      navigate('recipes');
                    }}
                    className="hover:text-clay-600 transition-colors"
                  >
                    Recipes
                  </button>
                </li>
                <li aria-hidden="true">/</li>
                <li className="text-ink-2 dark:text-paper-3 font-medium">{r.category}</li>
              </ol>
            </nav>

            <p className="eyebrow text-clay-600 dark:text-clay-400 mb-3">{r.cuisine}</p>

            <h1 className="font-display text-[clamp(28px,4.5vw,46px)] leading-[1.08] font-600">{r.title}</h1>

            {(hasRating(r) || r.chef?.name) && (
              <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13.5px]">
                {hasRating(r) && (
                  <span className="flex items-center gap-2">
                    <span className="flex items-center gap-0.5" aria-label={`Rated ${r.ratings} out of 5`}>
                      {[0, 1, 2, 3, 4].map((s) => (
                        <Star
                          key={s}
                          size={15}
                          className={s < Math.round(r.ratings) ? 'fill-clay-500 text-clay-500' : 'text-paper-3 dark:text-night-3'}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                    <span className="font-semibold tabular-nums">{r.ratings}</span>
                    <span className="text-ink-3">({r.reviews.toLocaleString()})</span>
                  </span>
                )}
                {r.chef?.name && (
                  <>
                    {hasRating(r) && <span className="text-paper-3 dark:text-night-3" aria-hidden="true">·</span>}
                    <span className="text-ink-3">By {r.chef.name}</span>
                  </>
                )}
              </div>
            )}

            <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-ink-2 dark:text-paper-3">
              {r.description}
            </p>

            {/* Facts */}
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-4 py-5 border-y hairline">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="eyebrow text-ink-3 mb-1">{k}</dt>
                  <dd className="font-display text-[19px] sm:text-[21px] font-600 tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>

            {/* Actions */}
            <div className="no-print mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setCooking(true)} className="btn-primary group">
                <ChefHat size={17} aria-hidden="true" />
                Start cooking
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  addRecipeToGrocery(r, servings);
                  setAdded(true);
                  showToast('Ingredients added to your list');
                  setTimeout(() => setAdded(false), 2000);
                }}
                className="btn-outline"
              >
                {added ? <Check size={16} className="text-olive-500" /> : <ShoppingCart size={16} />}
                {added ? 'Added to list' : 'Add to list'}
              </button>

              <button
                type="button"
                onClick={() => {
                  addMealToPlan('Mon', 'dinner', r);
                  showToast('Added recipe to Monday Dinner plan');
                }}
                className="btn-outline"
              >
                <Calendar size={16} />
                Add to Plan
              </button>

              <button type="button" onClick={jumpToRecipe} className="btn-ghost">
                <ArrowDown size={15} aria-hidden="true" />
                Jump to recipe
              </button>
            </div>
            <p aria-live="polite" className="sr-only">
              {added ? 'Ingredients added to your shopping list' : ''}
              {shared ? 'Recipe link shared' : ''}
            </p>
          </div>

          {/* Timer */}
          {secs > 0 && (
            <div className="no-print mt-8 flex items-center justify-between gap-4 p-4 rounded-2xl bg-ink text-white lift">
              <div className="flex items-center gap-3">
                <Timer size={20} className={running ? 'animate-pulse' : ''} aria-hidden="true" />
                <div>
                  <p className="font-display text-[26px] font-600 tabular-nums leading-none">{mm(secs)}</p>
                  <p className="text-[11px] text-white/75 mt-1">{running ? 'Running' : 'Paused'}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRunning(!running)}
                  aria-label={running ? 'Pause timer' : 'Resume timer'}
                  className="w-11 h-11 grid place-items-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                >
                  {running ? <Pause size={17} /> : <Play size={17} />}
                </button>
                <button
                  type="button"
                  onClick={() => { setSecs(0); setRunning(false); }}
                  aria-label="Reset timer"
                  className="w-11 h-11 grid place-items-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Ingredients + Method */}
          <div id="recipe" className="mt-10 grid lg:grid-cols-[320px_1fr] gap-10 lg:gap-14 items-start scroll-mt-6">
            <aside className="lg:sticky lg:top-6">
              <div className="p-5 sm:p-6 rounded-2xl surface border hairline">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-[21px] font-600">Ingredients</h2>
                  <button
                    type="button"
                    onClick={copyList}
                    className="no-print flex items-center gap-1.5 text-[12px] font-semibold text-clay-600 dark:text-clay-400 hover:underline underline-offset-2"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="no-print flex items-center justify-between mb-4 pb-4 border-b hairline">
                  <span className="text-[13px] font-medium text-ink-3 flex items-center gap-1.5">
                    <Users size={13} aria-hidden="true" /> Servings
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setServings(Math.max(1, servings - 1))}
                      disabled={servings <= 1}
                      aria-label="Decrease servings"
                      className="w-9 h-9 grid place-items-center rounded-full border hairline hover:bg-paper-2 dark:hover:bg-night-3 transition-colors disabled:opacity-30"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-9 text-center font-display text-[19px] font-600 tabular-nums" aria-live="polite">
                      {servings}
                    </span>
                    <button
                      type="button"
                      onClick={() => setServings(Math.min(24, servings + 1))}
                      aria-label="Increase servings"
                      className="w-9 h-9 grid place-items-center rounded-full border hairline hover:bg-paper-2 dark:hover:bg-night-3 transition-colors"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>

                <ul className="space-y-0.5">
                  {r.ingredients.map((ing) => {
                    const got = gotIngredients.includes(ing.id);
                    return (
                      <li key={ing.id}>
                        <button
                          type="button"
                          onClick={() => setGot((p) => (p.includes(ing.id) ? p.filter((x) => x !== ing.id) : [...p, ing.id]))}
                          aria-pressed={got}
                          className="w-full flex items-start gap-3 py-2 text-left group"
                        >
                          <span
                            className={`mt-0.5 w-[18px] h-[18px] shrink-0 rounded-[5px] border grid place-items-center transition-all ${
                              got ? 'bg-olive-500 border-olive-500 text-white' : 'border-paper-3 dark:border-night-3 group-hover:border-clay-400'
                            }`}
                          >
                            {got && <Check size={11} strokeWidth={3} aria-hidden="true" />}
                          </span>
                          <span className={`flex-1 text-[14px] leading-snug ${got ? 'text-ink-3 line-through' : ''}`}>
                            <span className="font-semibold tabular-nums">{amount(ing.amount, ing.unit)}</span>{' '}
                            {ing.name}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            <section aria-labelledby="method">
              <div className="flex items-baseline justify-between mb-6">
                <h2 id="method" className="font-display text-[25px] font-600">Method</h2>
                {progress > 0 && (
                  <span className="no-print text-[12.5px] font-semibold text-olive-500 tabular-nums">{progress}% done</span>
                )}
              </div>

              <ol className="space-y-0">
                {r.instructions.map((ins, i) => {
                  const done = doneSteps.includes(ins.step);
                  const last = i === r.instructions.length - 1;
                  return (
                    <li key={ins.step} className="relative flex gap-4 sm:gap-5">
                      <div className="flex flex-col items-center shrink-0">
                        <button
                          type="button"
                          onClick={() => setDone((p) => (p.includes(ins.step) ? p.filter((x) => x !== ins.step) : [...p, ins.step]))}
                          aria-pressed={done}
                          aria-label={`Mark step ${ins.step} ${done ? 'incomplete' : 'complete'}`}
                          className={`w-9 h-9 grid place-items-center rounded-full font-display text-[15px] font-600 transition-all active:scale-90 ${
                            done ? 'bg-olive-500 text-white' : 'bg-paper-2 dark:bg-night-2 text-ink dark:text-paper hover:bg-clay-100 dark:hover:bg-night-3'
                          }`}
                        >
                          {done ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : ins.step}
                        </button>
                        {!last && <div className="w-px flex-1 my-2 bg-paper-3 dark:bg-night-3" aria-hidden="true" />}
                      </div>

                      <div className={`pb-8 flex-1 transition-opacity ${done ? 'opacity-45' : ''}`}>
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <h3 className={`font-display text-[18px] font-600 ${done ? 'line-through' : ''}`}>{ins.title}</h3>
                          {ins.timer && !done && (
                            <button
                              type="button"
                              onClick={() => { setSecs(ins.timer! * 60); setRunning(true); }}
                              className="no-print flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-clay-50 dark:bg-night-2 text-clay-600 dark:text-clay-400 text-[11.5px] font-semibold hover:bg-clay-100 dark:hover:bg-night-3 transition-colors"
                            >
                              <Timer size={12} aria-hidden="true" />
                              {ins.timer} min timer
                            </button>
                          )}
                        </div>
                        <p className="text-[15px] leading-[1.75] text-ink-2 dark:text-paper-3">{ins.description}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Notes */}
              {r.notes && r.notes.length > 0 && (
                <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-olive-50 dark:bg-night-2 border border-olive-400/25">
                  <h2 className="flex items-center gap-2 font-display text-[19px] font-600 mb-3">
                    <Lightbulb size={17} className="text-olive-500" aria-hidden="true" />
                    Cook&rsquo;s notes
                  </h2>
                  <ul className="space-y-2.5">
                    {r.notes.map((n, i) => (
                      <li key={i} className="flex gap-2.5 text-[14.5px] leading-[1.7] text-ink-2 dark:text-paper-3">
                        <span className="text-olive-500 shrink-0" aria-hidden="true">—</span>
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Nutrition — per serving, scales with the serving stepper */}
              {r.calories > 0 && (
                <section className="mt-6 p-5 sm:p-6 rounded-2xl surface border hairline" aria-labelledby="nutrition">
                  <div className="flex items-baseline justify-between gap-3 mb-4">
                    <h2 id="nutrition" className="font-display text-[19px] font-600">
                      Nutrition
                    </h2>
                    <span className="text-[12px] text-ink-3">Per serving · estimated</span>
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      ['Calories', `${r.calories}`],
                      ...(r.protein > 0 ? [['Protein', `${r.protein} g`]] : []),
                      ...(r.carbs > 0 ? [['Carbs', `${r.carbs} g`]] : []),
                      ...(r.fat > 0 ? [['Fat', `${r.fat} g`]] : []),
                    ].map(([k, v]) => (
                      <div key={k} className="p-3 rounded-lg bg-paper-2 dark:bg-night-3">
                        <dt className="eyebrow text-ink-3 mb-1">{k}</dt>
                        <dd className="font-display text-[20px] font-600 tabular-nums">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {/* Community Reviews & "I Cooked This" Section */}
              <div className="mt-10 pt-8 border-t hairline no-print">
                <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
                  <div>
                    <h3 className="font-display text-[22px] font-600 flex items-center gap-2">
                      <MessageSquare size={18} className="text-clay-500" />
                      Community Reviews & Notes
                    </h3>
                    <p className="text-[13px] text-ink-3 mt-0.5">
                      Tips and photos from home cooks who made this recipe
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="btn-outline text-[13px] h-9 px-4"
                  >
                    {showReviewForm ? 'Cancel' : '✍️ Write a Review'}
                  </button>
                </div>

                {/* Review Submission Form */}
                {showReviewForm && (
                  <div className="p-5 rounded-2xl surface border hairline mb-6 space-y-4 rise">
                    <h4 className="font-display text-[16px] font-600">Share your experience cooking {r.title}</h4>
                    <div>
                      <span className="eyebrow text-ink-3 block mb-1">Your Rating</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setNewRating(s)}
                            className="p-1 focus:outline-none"
                          >
                            <Star
                              size={20}
                              className={s <= newRating ? 'fill-clay-500 text-clay-500' : 'text-paper-3 dark:text-night-3'}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="eyebrow text-ink-3 block mb-1">Your Review / Tips</span>
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="How did it turn out? Any ingredient tweaks or timing notes?"
                        rows={3}
                        className="w-full p-3 rounded-xl border hairline bg-paper dark:bg-night-2 text-[14px]"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!newComment.trim()) return;
                          addReview({
                            recipeId: r.id,
                            userName: 'You',
                            userAvatar: '',
                            rating: newRating,
                            comment: newComment.trim(),
                            cookedThis: true,
                          });
                          setNewComment('');
                          setShowReviewForm(false);
                        }}
                        className="btn-primary text-[13px] h-9 px-4"
                      >
                        <Send size={13} /> Submit Review
                      </button>
                    </div>
                  </div>
                )}

                {/* Reviews List */}
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-2xl border hairline bg-paper-2/30 dark:bg-night-2/30">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-3">
                          <img src={rev.userAvatar} alt={rev.userName} className="w-9 h-9 rounded-full object-cover shrink-0" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[14px]">{rev.userName}</span>
                              {rev.cookedThis && (
                                <span className="px-2 py-px rounded-full bg-olive-500/10 text-olive-600 dark:text-olive-400 text-[10.5px] font-bold">
                                  ✓ Cooked This
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-ink-3">
                              <div className="flex text-clay-500">
                                {Array.from({ length: rev.rating }).map((_, idx) => (
                                  <Star key={idx} size={11} className="fill-clay-500" />
                                ))}
                              </div>
                              <span>· {rev.date}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => voteReviewHelpful(rev.id)}
                          className="flex items-center gap-1 text-[11.5px] text-ink-3 hover:text-clay-600 font-semibold"
                        >
                          <ThumbsUp size={12} /> {rev.helpfulCount}
                        </button>
                      </div>

                      <p className="text-[13.5px] leading-relaxed text-ink-2 dark:text-paper-3 pl-12">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <section className="no-print mt-14 pt-10 border-t hairline" aria-labelledby="related">
              <h2 id="related" className="section-title mb-6">More from {r.category}</h2>
              <div className="grid sm:grid-cols-3 gap-x-6 gap-y-7">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => setSelectedRecipe(rel)}
                    className="group text-left focus-visible:outline-none"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-paper-2 dark:bg-night-2 transition-shadow duration-300 group-hover:lift-card">
                      <img
                        src={rel.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-3 mb-1">
                      <span className="eyebrow text-clay-600 dark:text-clay-400">{rel.cuisine}</span>
                      {hasTiming(rel) && (
                        <>
                          <span className="w-3 h-px bg-paper-3 dark:bg-night-3" aria-hidden="true" />
                          <span className="text-[11px] font-medium text-ink-3 inline-flex items-center gap-1">
                            <Clock size={10} aria-hidden="true" />
                            {rel.cookingTime} min
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-[18px] leading-snug font-600 clamp-2 group-hover:text-clay-600 dark:group-hover:text-clay-400 transition-colors">
                      {rel.title}
                    </h3>
                  </button>
                ))}
              </div>

              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => { setSelectedRecipe(null); navigate('recipes'); }}
                  className="group inline-flex items-center gap-2 text-[14px] font-semibold text-ink-2 dark:text-paper-3 hover:text-clay-600 dark:hover:text-clay-400 transition-colors"
                >
                  Back to all recipes
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Sticky cooking bar — mobile only, always within thumb reach */}
        <div className="no-print sm:hidden sticky bottom-0 z-30 flex items-center gap-2 px-4 py-3 bg-paper/95 dark:bg-night/95 backdrop-blur-xl border-t hairline">
          <button
            type="button"
            onClick={jumpToRecipe}
            className="btn-outline flex-1 h-11"
          >
            <ArrowDown size={15} aria-hidden="true" />
            Ingredients
          </button>
          <button
            type="button"
            onClick={() => setCooking(true)}
            className="btn-primary flex-1 h-11"
          >
            <ChefHat size={16} aria-hidden="true" />
            Start cooking
          </button>
        </div>
      </div>
    </div>
  );
}
