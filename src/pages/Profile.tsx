import { useState } from 'react';
import { useStore } from '../store/useStore';
import RecipeCard from '../components/RecipeCard';
import {
  Bookmark,
  FolderOpen,
  Plus,
  Trash2,
  ArrowRight,
  SlidersHorizontal,
  Clock,
  Users,
  ChefHat,
} from 'lucide-react';

export default function Profile() {
  const {
    userProfile,
    setOnboardingOpen,
    recipes,
    customCollections,
    createCustomCollection,
    deleteCustomCollection,
    navigate,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'saved' | 'collections'>('saved');
  const [newColTitle, setNewColTitle] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [showColModal, setShowColModal] = useState(false);

  const savedRecipes = recipes.filter((r) => r.liked);

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColTitle.trim()) return;
    createCustomCollection(newColTitle.trim(), newColDesc.trim());
    setNewColTitle('');
    setNewColDesc('');
    setShowColModal(false);
  };

  return (
    <div className="page pb-20">
      {/* Header */}
      <header className="pt-10 sm:pt-14 pb-8">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-[12.5px] text-ink-3">
            <li>
              <button onClick={() => navigate('home')} className="hover:text-clay-600 transition-colors">
                Home
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-2 font-medium">Your kitchen</li>
          </ol>
        </nav>

        <p className="eyebrow text-clay-600 mb-3">Saved on this device</p>
        <h1 className="font-display text-[clamp(30px,5vw,46px)] leading-[1.06] font-600">Your kitchen</h1>
        <p className="mt-4 text-[15.5px] leading-[1.65] text-ink-2 max-w-[58ch]">
          Your saved recipes, collections and cooking preferences. Everything here is stored locally in
          your browser — there is no account and nothing is uploaded.
        </p>
      </header>

      {/* Cooking preferences */}
      <section aria-labelledby="prefs" className="mb-12">
        <div className="p-6 sm:p-8 rounded-2xl surface border hairline">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <h2 id="prefs" className="font-display text-[20px] font-600">
                Cooking preferences
              </h2>
              <p className="text-[13.5px] text-ink-3 mt-0.5">
                Used to tailor the recommendations on your home page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="btn-outline h-10 text-[13px] px-4 shrink-0"
            >
              <SlidersHorizontal size={14} />
              Edit preferences
            </button>
          </div>

          <dl className="grid sm:grid-cols-3 gap-6 pb-6 mb-6 border-b hairline">
            <div>
              <dt className="eyebrow text-ink-3 mb-1.5 flex items-center gap-1.5">
                <ChefHat size={13} /> Skill level
              </dt>
              <dd className="font-display text-[19px] font-600">{userProfile.cookingSkill}</dd>
            </div>
            <div>
              <dt className="eyebrow text-ink-3 mb-1.5 flex items-center gap-1.5">
                <Users size={13} /> Usual servings
              </dt>
              <dd className="font-display text-[19px] font-600 tabular-nums">
                {userProfile.householdSize}
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-ink-3 mb-1.5 flex items-center gap-1.5">
                <Clock size={13} /> Preferred time
              </dt>
              <dd className="font-display text-[19px] font-600 tabular-nums">
                Under {userProfile.preferredCookingTime} min
              </dd>
            </div>
          </dl>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="eyebrow text-ink-3 mb-2.5">Favourite cuisines</p>
              <div className="flex flex-wrap gap-2">
                {userProfile.favoriteCuisines.length > 0 ? (
                  userProfile.favoriteCuisines.map((c) => (
                    <span
                      key={c}
                      className="px-3 py-1 rounded-md bg-paper-2 border hairline text-[12.5px] font-medium text-ink-2"
                    >
                      {c}
                    </span>
                  ))
                ) : (
                  <span className="text-[13px] text-ink-3">None selected yet</span>
                )}
              </div>
            </div>

            <div>
              <p className="eyebrow text-ink-3 mb-2.5">Dietary preferences</p>
              <div className="flex flex-wrap gap-2">
                {userProfile.dietaryPreferences.length > 0 ? (
                  userProfile.dietaryPreferences.map((d) => (
                    <span
                      key={d}
                      className="px-3 py-1 rounded-md bg-clay-50 border border-clay-500/20 text-[12.5px] font-medium text-clay-700"
                    >
                      {d}
                    </span>
                  ))
                ) : (
                  <span className="text-[13px] text-ink-3">None selected yet</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b hairline mb-8">
        {[
          { id: 'saved' as const, label: 'Saved recipes', count: savedRecipes.length, icon: Bookmark },
          { id: 'collections' as const, label: 'Collections', count: customCollections.length, icon: FolderOpen },
        ].map((t) => {
          const Icon = t.icon;
          const on = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              aria-current={on ? 'page' : undefined}
              className={`flex items-center gap-2 px-4 py-3 text-[14px] font-medium border-b-2 -mb-px transition-colors ${
                on ? 'border-clay-500 text-ink' : 'border-transparent text-ink-3 hover:text-ink'
              }`}
            >
              <Icon size={15} />
              {t.label}
              <span className="text-[12px] text-ink-3 tabular-nums">{t.count}</span>
            </button>
          );
        })}
      </div>

      {/* Saved recipes */}
      {activeTab === 'saved' &&
        (savedRecipes.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {savedRecipes.map((r, i) => (
              <RecipeCard key={r.id} recipe={r} index={i} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center max-w-sm mx-auto surface rounded-2xl border hairline p-8">
            <Bookmark size={26} className="mx-auto text-ink-3 mb-3" aria-hidden="true" />
            <h3 className="font-display text-[20px] font-600 mb-2">No saved recipes yet</h3>
            <p className="text-[13.5px] leading-relaxed text-ink-3 mb-6">
              Tap the bookmark on any recipe and it will appear here.
            </p>
            <button type="button" onClick={() => navigate('recipes')} className="btn-primary">
              Browse recipes
            </button>
          </div>
        ))}

      {/* Collections */}
      {activeTab === 'collections' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <p className="text-[13.5px] text-ink-3">
              Group recipes into your own menus and themes.
            </p>
            <button
              type="button"
              onClick={() => setShowColModal(true)}
              className="btn-outline h-10 text-[13px] px-4"
            >
              <Plus size={14} /> New collection
            </button>
          </div>

          {customCollections.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-6">
              {customCollections.map((col) => {
                const colRecipes = recipes.filter((r) => col.recipeIds.includes(r.id));
                return (
                  <div
                    key={col.id}
                    className="p-6 rounded-2xl surface border hairline flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <h3 className="font-display text-[20px] font-600">{col.title}</h3>
                          <p className="text-[12px] text-ink-3 mt-0.5 tabular-nums">
                            {col.createdAt} · {col.recipeIds.length}{' '}
                            {col.recipeIds.length === 1 ? 'recipe' : 'recipes'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteCustomCollection(col.id)}
                          aria-label={`Delete ${col.title}`}
                          className="w-8 h-8 grid place-items-center rounded-lg text-ink-3 hover:text-clay-600 hover:bg-paper-2 transition-colors shrink-0"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      {col.description && (
                        <p className="text-[13.5px] leading-[1.6] text-ink-2 mb-4">{col.description}</p>
                      )}

                      {colRecipes.length > 0 && (
                        <div className="flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar">
                          {colRecipes.map((r) => (
                            <img
                              key={r.id}
                              src={r.image}
                              alt={r.title}
                              loading="lazy"
                              className="w-12 h-12 rounded-lg object-cover shrink-0"
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('recipes')}
                      className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-clay-600 hover:gap-2.5 transition-all self-start"
                    >
                      Add recipes
                      <ArrowRight size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center max-w-sm mx-auto surface rounded-2xl border hairline p-8">
              <FolderOpen size={26} className="mx-auto text-ink-3 mb-3" aria-hidden="true" />
              <h3 className="font-display text-[20px] font-600 mb-2">No collections yet</h3>
              <p className="text-[13.5px] leading-relaxed text-ink-3 mb-6">
                Create a collection to group recipes for a dinner party, a season, or a week of meals.
              </p>
              <button type="button" onClick={() => setShowColModal(true)} className="btn-primary">
                <Plus size={15} /> Create collection
              </button>
            </div>
          )}
        </div>
      )}

      {/* New collection modal */}
      {showColModal && (
        <div className="fixed inset-0 z-[80] fade" role="dialog" aria-modal="true" aria-label="Create collection">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setShowColModal(false)} />
          <div className="relative mx-auto mt-[15vh] w-[min(460px,92vw)] surface rounded-2xl border hairline lift-hi p-6 sheet-up">
            <h2 className="font-display text-[21px] font-600 mb-1.5">New collection</h2>
            <p className="text-[13px] text-ink-3 mb-6">Group recipes for a menu, season or occasion.</p>

            <form onSubmit={handleCreateCollection} className="space-y-4">
              <div>
                <label htmlFor="col-title" className="eyebrow text-ink-3 block mb-1.5">
                  Title
                </label>
                <input
                  id="col-title"
                  value={newColTitle}
                  onChange={(e) => setNewColTitle(e.target.value)}
                  placeholder="Summer dinner party"
                  required
                  autoFocus
                  className="w-full h-11 px-4 rounded-lg border hairline bg-paper text-[14px] focus:outline-none focus:border-clay-500 transition-colors"
                />
              </div>

              <div>
                <label htmlFor="col-desc" className="eyebrow text-ink-3 block mb-1.5">
                  Description <span className="normal-case tracking-normal font-normal">(optional)</span>
                </label>
                <textarea
                  id="col-desc"
                  value={newColDesc}
                  onChange={(e) => setNewColDesc(e.target.value)}
                  placeholder="What belongs in this collection?"
                  rows={3}
                  className="w-full p-3 rounded-lg border hairline bg-paper text-[14px] resize-none focus:outline-none focus:border-clay-500 transition-colors"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowColModal(false)} className="btn-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
