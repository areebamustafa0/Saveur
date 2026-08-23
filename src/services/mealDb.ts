import { Ingredient, Instruction, Recipe } from '../types';

const API_BASE = 'https://www.themealdb.com/api/json/v1/1';
const CACHE_KEY = 'saveur-themealdb-recipes-v1';
const MAX_RECIPES = 1000;

interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strMealThumb: string | null;
  strTags: string | null;
  strYoutube: string | null;
  [key: string]: string | null;
}

interface MealDbResponse {
  meals: MealDbMeal[] | null;
}

const parseIngredient = (meal: MealDbMeal, index: number): Ingredient | null => {
  const name = meal[`strIngredient${index}`]?.trim();
  const rawMeasure = meal[`strMeasure${index}`]?.trim() || '';
  if (!name) return null;

  const match = rawMeasure.match(/[\d.]+(?:\s*\/\s*\d+)?/);
  const fraction = match?.[0]?.includes('/')
    ? match[0].split('/').reduce((total, value, itemIndex) => itemIndex === 0 ? Number(value) : total / Number(value), 0)
    : Number(match?.[0] || 0);
  const unit = rawMeasure.replace(/[\d.]+(?:\s*\/\s*\d+)?/, '').trim() || 'to taste';

  return {
    id: `mealdb-${meal.idMeal}-ingredient-${index}`,
    name,
    amount: Number.isFinite(fraction) ? fraction : 0,
    unit,
    checked: false,
  };
};

const parseInstructions = (meal: MealDbMeal): Instruction[] => {
  const text = meal.strInstructions?.trim() || '';
  const chunks = text
    .split(/\r?\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const steps = chunks.length ? chunks : text.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);

  return steps.slice(0, 12).map((description, index) => ({
    step: index + 1,
    title: index === 0 ? 'Prepare the ingredients' : `Step ${index + 1}`,
    description,
  }));
};

const getDescription = (meal: MealDbMeal) => {
  const firstSentence = (meal.strInstructions || '').split(/(?<=[.!?])\s/)[0]?.trim();
  return firstSentence || `${meal.strCategory || 'Recipe'} from ${meal.strArea || 'around the world'}.`;
};

const toRecipe = (meal: MealDbMeal): Recipe => {
  const ingredients = Array.from({ length: 20 }, (_, index) => parseIngredient(meal, index + 1)).filter(
    (item): item is Ingredient => item !== null
  );
  const instructions = parseInstructions(meal);
  const tags = [meal.strCategory, meal.strArea, ...(meal.strTags?.split(',') || [])]
    .filter((tag): tag is string => Boolean(tag?.trim()))
    .map((tag) => tag.trim());

  return {
    id: `mealdb-${meal.idMeal}`,
    title: meal.strMeal,
    description: getDescription(meal),
    image: meal.strMealThumb || '',
    images: meal.strMealThumb ? [meal.strMealThumb] : [],
    videoUrl: meal.strYoutube || undefined,
    chef: {
      id: 'mealdb',
      name: 'TheMealDB Community',
      avatar: '',
      verified: false,
      followers: 0,
    },
    ratings: 0,
    reviews: 0,
    cookingTime: 0,
    difficulty: 'Easy',
    servings: 4,
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    ingredients,
    instructions: instructions.length ? instructions : [{ step: 1, title: 'Method', description: 'Follow the preparation notes for this recipe.' }],
    tags,
    cuisine: meal.strArea || 'International',
    category: meal.strCategory || 'Main',
    dietType: [],
    isPremium: false,
    isSponsored: false,
    createdAt: new Date(),
    liked: false,
    saved: false,
    likes: 0,
    source: 'themealdb',
  };
};

const getCachedRecipes = (): Recipe[] | null => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const recipes = JSON.parse(raw) as Recipe[];
    return Array.isArray(recipes) ? recipes : null;
  } catch {
    return null;
  }
};

export const fetchMealDbRecipes = async (): Promise<Recipe[]> => {
  const cached = getCachedRecipes();
  if (cached?.length) return cached;

  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const responses = await Promise.allSettled(
    alphabet.map(async (letter) => {
      const response = await fetch(`${API_BASE}/search.php?f=${letter}`);
      if (!response.ok) throw new Error(`Unable to load recipes beginning with ${letter}`);
      return (await response.json()) as MealDbResponse;
    })
  );

  const seen = new Set<string>();
  const recipes = responses.flatMap((result) => {
    if (result.status !== 'fulfilled') return [];
    return (result.value.meals || []).map(toRecipe);
  }).filter((recipe) => {
    if (seen.has(recipe.id)) return false;
    seen.add(recipe.id);
    return true;
  }).slice(0, MAX_RECIPES);

  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(recipes));
  } catch {
    // Caching is optional. The catalog still works if browser storage is unavailable.
  }

  return recipes;
};