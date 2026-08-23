import { useState } from 'react';
import { useStore } from '../store/useStore';
import { X, Check, Sparkles, ChefHat, Clock, Users } from 'lucide-react';

const CUISINES = ['Italian', 'Pakistani', 'Mediterranean', 'Thai', 'Asian', 'Continental', 'American', 'French', 'Mexican'];
const DIETS = ['High-Protein', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Low-Carb', 'Halal'];
const ALLERGIES = ['Peanuts', 'Tree Nuts', 'Dairy', 'Eggs', 'Shellfish', 'Soy', 'Gluten'];

export default function OnboardingModal() {
  const { onboardingOpen, setOnboardingOpen, userProfile, updateUserProfile, showToast } = useStore();

  const [cuisines, setCuisines] = useState<string[]>(userProfile.favoriteCuisines);
  const [diets, setDiets] = useState<string[]>(userProfile.dietaryPreferences);
  const [allergies, setAllergies] = useState<string[]>(userProfile.allergies);
  const [skill, setSkill] = useState(userProfile.cookingSkill);
  const [household, setHousehold] = useState(userProfile.householdSize);
  const [time, setTime] = useState(userProfile.preferredCookingTime);

  if (!onboardingOpen) return null;

  const toggleItem = (list: string[], item: string, setter: (val: string[]) => void) => {
    if (list.includes(item)) {
      setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleSave = () => {
    updateUserProfile({
      favoriteCuisines: cuisines,
      dietaryPreferences: diets,
      allergies,
      cookingSkill: skill,
      householdSize: household,
      preferredCookingTime: time,
    });
    showToast('✨ Cooking preferences updated! Your feed is personalized.');
    setOnboardingOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[80] fade" role="dialog" aria-modal="true" aria-label="Personalize cooking preferences">
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setOnboardingOpen(false)} />

      <div className="relative mx-auto mt-[5vh] w-[min(680px,94vw)] max-h-[88vh] overflow-y-auto rounded-3xl surface border hairline lift-hi flex flex-col sheet-up">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 surface px-6 py-5 border-b hairline flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-clay-500/10 text-clay-600 dark:text-clay-400 grid place-items-center">
              <Sparkles size={18} />
            </span>
            <div>
              <h2 className="font-display text-[20px] font-600">Personalize Your Kitchen</h2>
              <p className="text-[12.5px] text-ink-3">Tailor Saveur to your dietary goals and taste</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOnboardingOpen(false)}
            className="w-9 h-9 grid place-items-center rounded-full hover:bg-paper-2 dark:hover:bg-night-3 text-ink-3 hover:text-ink transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Favorite Cuisines */}
          <div>
            <label className="eyebrow text-clay-600 dark:text-clay-400 mb-2 block">1. Favorite Cuisines</label>
            <p className="text-[13.5px] text-ink-3 mb-3">Select the flavors you cook or explore most often:</p>
            <div className="flex flex-wrap gap-2">
              {CUISINES.map((c) => {
                const on = cuisines.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleItem(cuisines, c, setCuisines)}
                    className={on ? 'chip-on' : 'chip'}
                  >
                    {on && <Check size={13} className="text-clay-500" />}
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dietary Preferences */}
          <div>
            <label className="eyebrow text-clay-600 dark:text-clay-400 mb-2 block">2. Dietary Goal</label>
            <p className="text-[13.5px] text-ink-3 mb-3">Filter recipes automatically based on your lifestyle:</p>
            <div className="flex flex-wrap gap-2">
              {DIETS.map((d) => {
                const on = diets.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleItem(diets, d, setDiets)}
                    className={on ? 'chip-on' : 'chip'}
                  >
                    {on && <Check size={13} className="text-clay-500" />}
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Allergies & Restrictions */}
          <div>
            <label className="eyebrow text-clay-600 dark:text-clay-400 mb-2 block">3. Allergies & Restrictions</label>
            <p className="text-[13.5px] text-ink-3 mb-3">Ingredients we should flag in your recipe views:</p>
            <div className="flex flex-wrap gap-2">
              {ALLERGIES.map((a) => {
                const on = allergies.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleItem(allergies, a, setAllergies)}
                    className={on ? 'chip-on' : 'chip'}
                  >
                    {on && <Check size={13} className="text-clay-500" />}
                    {a}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skill & Household Size */}
          <div className="grid sm:grid-cols-2 gap-6 pt-2">
            <div>
              <label className="eyebrow text-clay-600 dark:text-clay-400 mb-2 flex items-center gap-1.5">
                <ChefHat size={14} /> Cooking Skill
              </label>
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value as any)}
                className="w-full h-11 px-3.5 rounded-xl border hairline bg-paper dark:bg-night-2 text-[14px] font-semibold text-ink dark:text-paper focus:outline-none focus:border-clay-400"
              >
                <option value="Beginner">Beginner (Simple & quick)</option>
                <option value="Intermediate">Intermediate (Home chef)</option>
                <option value="Advanced">Advanced (Multi-step gourmets)</option>
                <option value="Master Chef">Master Chef (Professional techniques)</option>
              </select>
            </div>

            <div>
              <label className="eyebrow text-clay-600 dark:text-clay-400 mb-2 flex items-center gap-1.5">
                <Users size={14} /> Default Servings
              </label>
              <div className="flex items-center gap-3 h-11 px-3.5 rounded-xl border hairline bg-paper dark:bg-night-2">
                <span className="text-[14px] font-semibold text-ink dark:text-paper flex-1">
                  {household} {household === 1 ? 'person' : 'people'}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setHousehold(Math.max(1, household - 1))}
                    className="w-7 h-7 rounded-lg border hairline grid place-items-center text-[13px] font-bold"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setHousehold(Math.min(12, household + 1))}
                    className="w-7 h-7 rounded-lg border hairline grid place-items-center text-[13px] font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Preferred Time */}
          <div>
            <label className="eyebrow text-clay-600 dark:text-clay-400 mb-2 flex items-center gap-1.5">
              <Clock size={14} /> Ideal Cooking Time
            </label>
            <div className="grid grid-cols-3 gap-3 mt-2">
              {[15, 30, 45].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTime(t)}
                  className={`h-11 rounded-xl text-[13.5px] font-semibold transition-all ${
                    time === t
                      ? 'bg-clay-500 text-ink shadow-sm'
                      : 'border hairline hover:border-clay-400 text-ink-2 dark:text-paper-3'
                  }`}
                >
                  Under {t} min
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 surface px-6 py-4 border-t hairline flex items-center justify-between">
          <button
            type="button"
            onClick={() => setOnboardingOpen(false)}
            className="btn-ghost"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="btn-primary"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
