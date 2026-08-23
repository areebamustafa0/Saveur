import { Recipe } from '../types';
import { recipes as baseRecipes } from './recipes';

const px = (id: string, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${Math.round(
    w * 0.72
  )}`;

/**
 * Build a srcSet from a Pexels URL by rewriting its width parameter, so a
 * card rendered at ~400px no longer downloads a 1200px original.
 */
export const srcSetFor = (url: string, widths: number[] = [400, 600, 900, 1200]) => {
  if (!url.includes('images.pexels.com')) return undefined;
  return widths
    .map((w) => {
      const scaled = url
        .replace(/([?&])w=\d+/, `$1w=${w}`)
        .replace(/([?&])h=\d+/, `$1h=${Math.round(w * 0.66)}`);
      return `${scaled} ${w}w`;
    })
    .join(', ');
};

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/* ─────────────────────────────────────────────
   Authored detail for the in-house recipes.
   External recipes intentionally omit these —
   we never invent timings or tips we don't have.
   ───────────────────────────────────────────── */
const TIMING: Record<string, { prep: number; cook: number }> = {
  r1: { prep: 10, cook: 15 },
  r2: { prep: 5, cook: 15 },
  r3: { prep: 6, cook: 12 },
  r4: { prep: 10, cook: 15 },
  r5: { prep: 30, cook: 45 },
  r6: { prep: 12, cook: 18 },
  r7: { prep: 15, cook: 30 },
  r8: { prep: 20, cook: 15 },
  r9: { prep: 10, cook: 30 },
  r10: { prep: 12, cook: 8 },
  r11: { prep: 10, cook: 20 },
  r12: { prep: 25, cook: 170 },
  r13: { prep: 15, cook: 75 },
  r14: { prep: 12, cook: 0 },
  r15: { prep: 10, cook: 20 },
  r16: { prep: 10, cook: 25 },
};

const NOTES: Record<string, string[]> = {
  r1: [
    'Pounding the breasts to an even thickness stops the thin end drying out before the thick end is cooked.',
    'No sun-dried tomatoes? A spoon of tomato paste fried in the butter gives similar depth.',
    'The sauce thickens as it cools — pull it off the heat while it still looks slightly loose.',
  ],
  r2: [
    'Guanciale is traditional, but pancetta works. Streaky bacon changes the dish, though it is still good.',
    'If the sauce scrambles, the pan was too hot. Take it off the heat entirely before the eggs go in.',
    'Carbonara does not reheat. Make only what you will eat.',
  ],
  r3: [
    'Skin-on fillets crisp better and hold together in the pan.',
    'Honey burns quickly — add the glaze only after the fish has been flipped.',
    'Swap soy for tamari to keep the dish gluten-free.',
  ],
  r4: [
    'Roast the chickpeas hot and dry; any moisture left on them will steam instead of crisp.',
    'The tahini dressing seizes before it loosens. Keep adding water a spoon at a time.',
    'Assembled without dressing, this keeps for four days in the fridge.',
  ],
  r5: [
    'Soaking the rice is not optional — it is what gives you long, separate grains.',
    'Fry the onions until deep gold, not brown. Bitter birista will run through the whole pot.',
    'Rest the pot ten minutes off the heat before opening. The steam is still cooking.',
  ],
  r6: [
    'Frying the curry paste in the thick coconut cream until the oil splits is the whole dish.',
    'Press the tofu properly. Wet tofu will never crisp.',
    'Add the basil off the heat so it stays green.',
  ],
  r7: [
    'The bhuno stage is where the flavour is made. Keep the heat high and keep stirring.',
    'Fish the tomato skins out once they lift — they will not soften further.',
    'Reserve some ginger for the end; raw julienne on top is part of the dish.',
  ],
  r8: [
    'Squeeze the grated onion bone dry or the mince will slide off the skewer.',
    'Knead the mince until it turns slightly sticky. That is the protein binding.',
    'Chill before shaping. Cold mince is far easier to handle.',
  ],
  r9: [
    'Skim the foam while the lentils boil for a cleaner, sweeter daal.',
    'Whisk the cooked lentils hard — that is what makes them creamy, not cream.',
    'Pour the tarka over at the table so people hear it.',
  ],
  r10: [
    'Butter and cocoa the ramekins thoroughly. This is your insurance for a clean turn-out.',
    'Eight minutes is the whole trick. Set tops, wobbling centre.',
    'The batter can be made ahead and baked straight from the fridge — add one minute.',
  ],
  r11: [
    'Reduce the sauce further than feels right. Loose sauce means the eggs sink and poach unevenly.',
    'Cover the pan for the eggs — the trapped steam sets the tops while the yolks stay soft.',
    'Good bread is not optional here. It is half the dish.',
  ],
  r12: [
    'Beef shin over mince, every time. The collagen is what gives the sauce its body.',
    'The milk before the wine is not a typo — it is the traditional Bolognese order and it tenderises the meat.',
    'It is better on day two. Make it the night before if you can.',
  ],
  r13: [
    'An hour uncovered in the fridge dries the skin and makes the difference between crisp and leathery.',
    'Push the butter under the skin, not just over it. That is what keeps the breast from drying out.',
    'Do not skip the rest. Twenty minutes is the difference between juicy and dry.',
  ],
  r14: [
    'There is no lettuce in a village salad. Tomatoes and cucumber carry it.',
    'Salting the tomatoes early draws out juice that mixes with the oil into a dressing.',
    'Leave the feta in a slab. Crumbling it turns the salad into a paste.',
  ],
  r15: [
    'Never boil the broth after the miso goes in — it turns grainy and loses its sweetness.',
    'Cook the noodles in separate water or the starch clouds the broth.',
    'Six and a half minutes is the jammy-yolk window. Time it properly.',
  ],
  r16: [
    'Take the onions further than you think. Deep gold is where the flavour lives.',
    'Mashing a spoonful of chickpeas thickens the sauce without any cream or flour.',
    'The amchur at the end is essential. Without that sourness it tastes flat.',
  ],
};

/* ── Enrichment ── */
const enrich = (recipe: Recipe): Recipe => {
  const timing = TIMING[recipe.id];
  return {
    ...recipe,
    source: recipe.source ?? 'local',
    slug: recipe.slug ?? slugify(recipe.title),
    prepTime: recipe.prepTime ?? timing?.prep,
    cookTime: recipe.cookTime ?? timing?.cook,
    notes: recipe.notes ?? NOTES[recipe.id],
  };
};

export const recipes: Recipe[] = baseRecipes.map(enrich);
export const enrichRecipe = enrich;

export const featured = recipes.find((r) => r.id === 'r7') ?? recipes[0];

/** In-house recipes carry verified timings, ratings and notes. */
export const isCurated = (r: Recipe) => r.source !== 'themealdb';
export const hasTiming = (r: Recipe) => r.cookingTime > 0;
export const hasRating = (r: Recipe) => r.ratings > 0;
export const totalTime = (r: Recipe) =>
  r.prepTime && r.cookTime ? r.prepTime + r.cookTime : r.cookingTime;

const text = (r: Recipe) =>
  `${r.title} ${r.category} ${r.cuisine} ${r.tags.join(' ')} ${r.dietType.join(' ')}`.toLowerCase();

const hasWord = (r: Recipe, ...words: string[]) => {
  const haystack = text(r);
  return words.some((w) => haystack.includes(w));
};

const hasIngredient = (r: Recipe, ...words: string[]) =>
  r.ingredients.some((i) => words.some((w) => i.name.toLowerCase().includes(w)));

/* ── Categories ── */
export interface Category {
  id: string;
  label: string;
  blurb: string;
  image: string;
  match: (r: Recipe) => boolean;
}

export const categories: Category[] = [
  {
    id: 'chicken',
    label: 'Chicken',
    blurb: 'The weeknight workhorse — from fast skillet suppers to slow, spiced pots.',
    image: px('6113813'),
    match: (r) => hasWord(r, 'chicken') || hasIngredient(r, 'chicken'),
  },
  {
    id: 'pasta',
    label: 'Pasta',
    blurb: 'Simple sauces, good pasta, and the technique that ties them together.',
    image: px('27977143'),
    match: (r) => hasWord(r, 'pasta', 'carbonara', 'spaghetti', 'macaroni', 'lasagne', 'noodle'),
  },
  {
    id: 'seafood',
    label: 'Seafood',
    blurb: 'Fish and shellfish cooked briefly and seasoned confidently.',
    image: px('20505438'),
    match: (r) =>
      hasWord(r, 'seafood', 'fish') ||
      hasIngredient(r, 'salmon', 'prawn', 'shrimp', 'cod', 'tuna'),
  },
  {
    id: 'vegetarian',
    label: 'Vegetarian',
    blurb: 'Vegetable-led cooking that never feels like the side dish.',
    image: px('16123121'),
    match: (r) => hasWord(r, 'vegetarian', 'vegan'),
  },
  {
    id: 'beef',
    label: 'Beef & Lamb',
    blurb: 'Grills, braises and the cuts that reward a little patience.',
    image: px('29244071'),
    match: (r) => hasWord(r, 'beef', 'lamb', 'goat', 'steak', 'kebab', 'bbq'),
  },
  {
    id: 'dessert',
    label: 'Desserts',
    blurb: 'Sweet things worth the extra pan to wash.',
    image: px('12927134'),
    match: (r) => hasWord(r, 'dessert', 'cake', 'pudding', 'sweet'),
  },
  {
    id: 'breakfast',
    label: 'Breakfast',
    blurb: 'Early food, from five-minute eggs to slow weekend baking.',
    image: px('18535642'),
    match: (r) => hasWord(r, 'breakfast', 'brunch'),
  },
  {
    id: 'soup',
    label: 'Soups',
    blurb: 'Bowls built on good stock and long, unhurried simmering.',
    image: px('17320991'),
    match: (r) => hasWord(r, 'soup', 'broth', 'stew', 'daal', 'dal'),
  },
  {
    id: 'salad',
    label: 'Salads & Bowls',
    blurb: 'Crisp, layered plates that hold up for lunch the next day.',
    image: px('4087619'),
    match: (r) => hasWord(r, 'salad', 'bowl'),
  },
  {
    id: 'sides',
    label: 'Starters & Sides',
    blurb: 'Small plates, snacks and the things that round out a table.',
    image: px('9738980'),
    match: (r) => hasWord(r, 'starter', 'side', 'snack', 'appetiser', 'appetizer'),
  },
  {
    id: 'subcontinent',
    label: 'Subcontinental',
    blurb: 'Karahi, daal, biryani and the spice work behind them.',
    image: px('28674660'),
    match: (r) => hasWord(r, 'pakistani', 'indian', 'karahi', 'biryani', 'daal', 'dal'),
  },
  {
    id: 'quick',
    label: 'Under 30 Minutes',
    blurb: 'Real cooking that fits inside a weeknight.',
    image: px('14930758'),
    match: (r) => hasTiming(r) && r.cookingTime <= 30,
  },
];

/* ── Collections ── */
export interface Collection {
  id: string;
  title: string;
  blurb: string;
  image: string;
  match: (r: Recipe) => boolean;
}

export const collections: Collection[] = [
  {
    id: 'weeknight',
    title: 'Weeknight Dinners',
    blurb: 'Dinner on the table without a project. Everything here is done inside forty-five minutes.',
    image: px('9760210'),
    match: (r) => hasTiming(r) && r.cookingTime <= 45,
  },
  {
    id: 'thirty',
    title: '30-Minute Meals',
    blurb: 'Our fastest recipes, chosen because they still taste like you tried.',
    image: px('27977143'),
    match: (r) => hasTiming(r) && r.cookingTime <= 30,
  },
  {
    id: 'comfort',
    title: 'Comfort Food',
    blurb: 'Slow pots, rich sauces and the food you cook when the week has been long.',
    image: px('6113820'),
    match: (r) => hasWord(r, 'karahi', 'daal', 'dal', 'stew', 'curry', 'pasta', 'biryani'),
  },
  {
    id: 'meatless',
    title: 'The Vegetarian Table',
    blurb: 'Vegetable cooking with enough backbone to be the main event.',
    image: px('16123121'),
    match: (r) => hasWord(r, 'vegetarian', 'vegan'),
  },
  {
    id: 'sweet',
    title: 'Baking & Sweets',
    blurb: 'Puddings, cakes and the sweet end of the meal.',
    image: px('9501658'),
    match: (r) => hasWord(r, 'dessert', 'cake', 'pudding', 'sweet'),
  },
  {
    id: 'gathering',
    title: 'Cooking for a Crowd',
    blurb: 'Bigger dishes for the nights you are feeding a table rather than a plate.',
    image: px('4224311'),
    match: (r) => r.servings >= 6 || hasWord(r, 'biryani', 'roast'),
  },
];

/* ── Filters shared by the discovery page ── */
export const DIET_FILTERS = [
  { id: 'vegetarian', label: 'Vegetarian', match: (r: Recipe) => hasWord(r, 'vegetarian', 'vegan') },
  { id: 'vegan', label: 'Vegan', match: (r: Recipe) => hasWord(r, 'vegan') },
  { id: 'gluten-free', label: 'Gluten-free', match: (r: Recipe) => hasWord(r, 'gluten-free') },
  { id: 'high-protein', label: 'High protein', match: (r: Recipe) => r.protein >= 30 },
];

export const TIME_FILTERS = [
  { id: 'lt15', label: 'Under 15 min', match: (r: Recipe) => hasTiming(r) && r.cookingTime <= 15 },
  { id: 'lt30', label: 'Under 30 min', match: (r: Recipe) => hasTiming(r) && r.cookingTime <= 30 },
  { id: 'lt60', label: 'Under 1 hour', match: (r: Recipe) => hasTiming(r) && r.cookingTime <= 60 },
  { id: 'gt60', label: 'Over 1 hour', match: (r: Recipe) => hasTiming(r) && r.cookingTime > 60 },
];

export const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'popular', label: 'Most popular' },
  { id: 'quickest', label: 'Quickest' },
] as const;

export type SortId = (typeof SORTS)[number]['id'];

export const sortRecipes = (list: Recipe[], sort: SortId): Recipe[] => {
  const copy = [...list];
  if (sort === 'newest') return copy.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  if (sort === 'popular') return copy.sort((a, b) => b.likes - a.likes);
  if (sort === 'quickest')
    return copy.sort((a, b) => (a.cookingTime || 9999) - (b.cookingTime || 9999));
  // Featured: our own tested recipes first, then the wider library.
  return copy.sort((a, b) => Number(isCurated(b)) - Number(isCurated(a)) || b.likes - a.likes);
};

export const searchRecipes = (list: Recipe[], query: string): Recipe[] => {
  const term = query.toLowerCase().trim();
  if (!term) return list;
  return list.filter(
    (r) =>
      r.title.toLowerCase().includes(term) ||
      r.description.toLowerCase().includes(term) ||
      r.cuisine.toLowerCase().includes(term) ||
      r.category.toLowerCase().includes(term) ||
      r.tags.some((t) => t.toLowerCase().includes(term)) ||
      r.ingredients.some((i) => i.name.toLowerCase().includes(term))
  );
};
