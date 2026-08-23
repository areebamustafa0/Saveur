import { create } from 'zustand';
import {
  Recipe,
  GroceryItem,
  UserProfile,
  RouteName,
  DayOfWeek,
  MealType,
  WeeklyMealPlan,
  CustomCollection,
  RecipeReview,
} from '../types';
export type { RouteName } from '../types';
import { fetchMealDbRecipes } from '../services/mealDb';
import { initialUserProfile, initialReviews, initialCustomCollections } from '../data/mockUserData';

export type ThemePref = 'system' | 'light' | 'dark';

/** Defaults to following the OS, but the reader can pin light or dark. */
const getInitialTheme = (): ThemePref => {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem('saveur-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch {
    /* storage unavailable */
  }
  return 'system';
};

/** Resolve a preference into the mode actually rendered. */
export const resolveTheme = (pref: ThemePref): 'light' | 'dark' => {
  if (pref !== 'system') return pref;
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const getSavedIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('saveur-saved') || '[]');
  } catch {
    return [];
  }
};

const persistSaved = (recipes: Recipe[]) => {
  const ids = recipes.filter((r) => r.liked).map((r) => r.id);
  localStorage.setItem('saveur-saved', JSON.stringify(ids));
};

const categorizeIngredient = (name: string): GroceryItem['category'] => {
  const lower = name.toLowerCase();
  if (/spinach|tomato|garlic|onion|lemon|cucumber|herbs|parsley|mint|basil|asparagus|kale|ginger|chilli|pepper|zucchini|mushroom/.test(lower))
    return 'Produce';
  if (/cream|butter|milk|cheese|parmesan|yoghurt|egg|feta|pecorino|mozzarella/.test(lower))
    return 'Dairy & Eggs';
  if (/chicken|salmon|beef|guanciale|pancetta|pork|fish|tofu|lamb|prawn|shrimp|meat/.test(lower))
    return 'Meat & Seafood';
  if (/flour|rice|pasta|spaghetti|honey|sugar|broth|tahini|chickpea|quinoa|lentil|soy|sauce|vinegar/.test(lower))
    return 'Pantry';
  if (/salt|pepper|oil|ghee|paprika|cumin|turmeric|coriander|seasoning|spice|masala|saffron|oregano/.test(lower))
    return 'Spices & Oils';
  return 'Other';
};

const emptyMealPlan = (): WeeklyMealPlan => ({
  Mon: {},
  Tue: {},
  Wed: {},
  Thu: {},
  Fri: {},
  Sat: {},
  Sun: {},
});

interface AppState {
  theme: ThemePref;
  setTheme: (pref: ThemePref) => void;
  toggleTheme: () => void;

  recipes: Recipe[];
  setRecipes: (recipes: Recipe[]) => void;
  toggleLike: (recipeId: string) => void;

  activeTab: RouteName;
  routeParam: string | null;
  navigate: (tab: RouteName, param?: string | null) => void;
  setActiveTab: (tab: string) => void;

  selectedRecipe: Recipe | null;
  setSelectedRecipe: (recipe: Recipe | null) => void;

  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  catalogStatus: 'idle' | 'loading' | 'ready' | 'error';
  catalogError: string | null;
  loadRecipeCatalog: () => Promise<void>;

  // Local cooking preferences (stored on this device only)
  userProfile: UserProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;

  // Grocery
  grocery: GroceryItem[];
  addRecipeToGrocery: (recipe: Recipe, servings: number) => void;
  addCustomGroceryItem: (name: string, amount: number, unit: string, category: GroceryItem['category']) => void;
  removeRecipeFromGrocery: (recipeId: string) => void;
  removeGroceryItem: (id: string) => void;
  toggleGrocery: (id: string) => void;
  clearGrocery: () => void;

  // Weekly Meal Plan
  mealPlan: WeeklyMealPlan;
  addMealToPlan: (day: DayOfWeek, mealType: MealType, recipe: Recipe) => void;
  removeMealFromPlan: (day: DayOfWeek, mealType: MealType) => void;
  clearMealPlan: () => void;
  generateGroceryFromMealPlan: () => void;

  // Custom Collections
  customCollections: CustomCollection[];
  createCustomCollection: (title: string, description: string) => void;
  deleteCustomCollection: (id: string) => void;
  toggleRecipeInCustomCollection: (collectionId: string, recipeId: string) => void;

  // Reviews & Community
  reviews: RecipeReview[];
  addReview: (review: Omit<RecipeReview, 'id' | 'date' | 'helpfulCount'>) => void;
  voteReviewHelpful: (reviewId: string) => void;

  // Recently Viewed
  recentlyViewedIds: string[];
  addRecentlyViewed: (recipeId: string) => void;

  // Toast
  toast: { id: number; message: string } | null;
  showToast: (message: string) => void;
}

export const useStore = create<AppState>((set, get) => ({
  theme: getInitialTheme(),
  setTheme: (pref) => {
    try {
      localStorage.setItem('saveur-theme', pref);
    } catch {
      /* storage unavailable — preference still applies for this session */
    }
    set({ theme: pref });
  },
  /** Header shortcut: flip to the opposite of what is currently rendered. */
  toggleTheme: () =>
    set((state) => {
      const next: ThemePref = resolveTheme(state.theme) === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('saveur-theme', next);
      } catch {
        /* storage unavailable */
      }
      return { theme: next };
    }),

  recipes: [],
  setRecipes: (incoming) => {
    const savedIds = getSavedIds();
    set({ recipes: incoming.map((r) => ({ ...r, liked: savedIds.includes(r.id) })) });
  },
  toggleLike: (recipeId) =>
    set((state) => {
      const recipes = state.recipes.map((r) =>
        r.id === recipeId ? { ...r, liked: !r.liked } : r
      );
      persistSaved(recipes);
      const selectedRecipe =
        state.selectedRecipe?.id === recipeId
          ? { ...state.selectedRecipe, liked: !state.selectedRecipe.liked }
          : state.selectedRecipe;

      const isSaved = recipes.find((r) => r.id === recipeId)?.liked;
      get().showToast(isSaved ? 'Recipe saved to collection' : 'Removed from collection');

      return { recipes, selectedRecipe };
    }),

  activeTab: 'home',
  routeParam: null,
  navigate: (tab, param = null) => set({ activeTab: tab, routeParam: param, searchOpen: false }),
  setActiveTab: (tab) => set({ activeTab: tab as RouteName, routeParam: null, searchOpen: false }),

  selectedRecipe: null,
  setSelectedRecipe: (recipe) => {
    set({ selectedRecipe: recipe });
    if (recipe) get().addRecentlyViewed(recipe.id);
  },

  searchOpen: false,
  setSearchOpen: (open) => set({ searchOpen: open }),

  catalogStatus: 'idle',
  catalogError: null,
  loadRecipeCatalog: async () => {
    const status = get().catalogStatus;
    if (status === 'loading' || status === 'ready') return;
    set({ catalogStatus: 'loading', catalogError: null });
    try {
      const external = await fetchMealDbRecipes();
      set((state) => {
        const savedIds = getSavedIds();
        const ids = new Set(state.recipes.map((r) => r.id));
        const merged = [
          ...state.recipes,
          ...external
            .filter((r) => !ids.has(r.id))
            .map((r) => ({ ...r, liked: savedIds.includes(r.id) })),
        ];
        return { recipes: merged, catalogStatus: 'ready' as const };
      });
    } catch {
      set({
        catalogStatus: 'error',
        catalogError: 'We could not load the wider recipe library just now.',
      });
    }
  },

  // Local cooking preferences
  userProfile: (() => {
    try {
      const raw = localStorage.getItem('saveur-user-profile');
      return raw ? { ...initialUserProfile, ...JSON.parse(raw) } : initialUserProfile;
    } catch {
      return initialUserProfile;
    }
  })(),
  updateUserProfile: (updates) =>
    set((state) => {
      const next = { ...state.userProfile, ...updates };
      localStorage.setItem('saveur-user-profile', JSON.stringify(next));
      return { userProfile: next };
    }),
  onboardingOpen: false,
  setOnboardingOpen: (open) => set({ onboardingOpen: open }),

  // Grocery
  grocery: [],
  addRecipeToGrocery: (recipe, servings) =>
    set((state) => {
      const ratio = servings / recipe.servings;
      const base = state.grocery.filter((g) => g.recipeId !== recipe.id);
      const items: GroceryItem[] = recipe.ingredients.map((ing) => ({
        id: `${recipe.id}-${ing.id}`,
        name: ing.name,
        amount: Math.round(ing.amount * ratio * 100) / 100,
        unit: ing.unit,
        recipeId: recipe.id,
        category: categorizeIngredient(ing.name),
        checked: false,
      }));
      const next = [...base, ...items];
      localStorage.setItem('saveur-grocery', JSON.stringify(next));
      get().showToast(`Added ingredients for ${recipe.title}`);
      return { grocery: next };
    }),
  addCustomGroceryItem: (name, amount, unit, category) =>
    set((state) => {
      const newItem: GroceryItem = {
        id: `custom-${Date.now()}`,
        name,
        amount,
        unit,
        category,
        checked: false,
        isCustom: true,
      };
      const next = [newItem, ...state.grocery];
      localStorage.setItem('saveur-grocery', JSON.stringify(next));
      get().showToast(`Added ${name} to shopping list`);
      return { grocery: next };
    }),
  removeRecipeFromGrocery: (recipeId) =>
    set((state) => {
      const next = state.grocery.filter((g) => g.recipeId !== recipeId);
      localStorage.setItem('saveur-grocery', JSON.stringify(next));
      return { grocery: next };
    }),
  removeGroceryItem: (id) =>
    set((state) => {
      const next = state.grocery.filter((g) => g.id !== id);
      localStorage.setItem('saveur-grocery', JSON.stringify(next));
      return { grocery: next };
    }),
  toggleGrocery: (id) =>
    set((state) => {
      const next = state.grocery.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g));
      localStorage.setItem('saveur-grocery', JSON.stringify(next));
      return { grocery: next };
    }),
  clearGrocery: () => {
    localStorage.setItem('saveur-grocery', '[]');
    get().showToast('Shopping list cleared');
    set({ grocery: [] });
  },

  // Weekly Meal Plan
  mealPlan: (() => {
    try {
      const raw = localStorage.getItem('saveur-meal-plan');
      return raw ? JSON.parse(raw) : emptyMealPlan();
    } catch {
      return emptyMealPlan();
    }
  })(),
  addMealToPlan: (day, mealType, recipe) =>
    set((state) => {
      const next = {
        ...state.mealPlan,
        [day]: { ...state.mealPlan[day], [mealType]: recipe },
      };
      localStorage.setItem('saveur-meal-plan', JSON.stringify(next));
      get().showToast(`Added ${recipe.title} to ${day} ${mealType}`);
      return { mealPlan: next };
    }),
  removeMealFromPlan: (day, mealType) =>
    set((state) => {
      const next = {
        ...state.mealPlan,
        [day]: { ...state.mealPlan[day], [mealType]: null },
      };
      localStorage.setItem('saveur-meal-plan', JSON.stringify(next));
      return { mealPlan: next };
    }),
  clearMealPlan: () => {
    const next = emptyMealPlan();
    localStorage.setItem('saveur-meal-plan', JSON.stringify(next));
    get().showToast('Weekly meal plan cleared');
    set({ mealPlan: next });
  },
  generateGroceryFromMealPlan: () => {
    const plan = get().mealPlan;
    const days = Object.keys(plan) as DayOfWeek[];
    let count = 0;
    days.forEach((day) => {
      const slot = plan[day];
      (['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).forEach((type) => {
        const recipe = slot[type];
        if (recipe) {
          get().addRecipeToGrocery(recipe, recipe.servings);
          count++;
        }
      });
    });
    get().showToast(
      count > 0
        ? `Shopping list generated from ${count} planned meals`
        : 'Add some meals to your weekly planner first'
    );
  },

  // Custom Collections
  customCollections: (() => {
    try {
      const raw = localStorage.getItem('saveur-custom-collections');
      return raw ? JSON.parse(raw) : initialCustomCollections;
    } catch {
      return initialCustomCollections;
    }
  })(),
  createCustomCollection: (title, description) =>
    set((state) => {
      const newCol: CustomCollection = {
        id: `usr_col_${Date.now()}`,
        title,
        description,
        recipeIds: [],
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      };
      const next = [newCol, ...state.customCollections];
      localStorage.setItem('saveur-custom-collections', JSON.stringify(next));
      get().showToast(`Created collection "${title}"`);
      return { customCollections: next };
    }),
  deleteCustomCollection: (id) =>
    set((state) => {
      const next = state.customCollections.filter((c) => c.id !== id);
      localStorage.setItem('saveur-custom-collections', JSON.stringify(next));
      get().showToast('Collection deleted');
      return { customCollections: next };
    }),
  toggleRecipeInCustomCollection: (collectionId, recipeId) =>
    set((state) => {
      const next = state.customCollections.map((c) => {
        if (c.id !== collectionId) return c;
        const exists = c.recipeIds.includes(recipeId);
        const recipeIds = exists
          ? c.recipeIds.filter((id) => id !== recipeId)
          : [...c.recipeIds, recipeId];
        return { ...c, recipeIds };
      });
      localStorage.setItem('saveur-custom-collections', JSON.stringify(next));
      get().showToast('Collection updated');
      return { customCollections: next };
    }),

  // Reviews
  reviews: initialReviews,
  addReview: (newRev) =>
    set((state) => {
      const review: RecipeReview = {
        ...newRev,
        id: `rev_${Date.now()}`,
        date: 'Just now',
        helpfulCount: 0,
      };
      get().showToast('Thank you — your note was added.');
      return { reviews: [review, ...state.reviews] };
    }),
  voteReviewHelpful: (reviewId) =>
    set((state) => ({
      reviews: state.reviews.map((r) =>
        r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
      ),
    })),

  // Recently Viewed
  recentlyViewedIds: (() => {
    try {
      const raw = localStorage.getItem('saveur-recently-viewed');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })(),
  addRecentlyViewed: (recipeId) =>
    set((state) => {
      const list = state.recentlyViewedIds.filter((id) => id !== recipeId);
      const next = [recipeId, ...list].slice(0, 10);
      localStorage.setItem('saveur-recently-viewed', JSON.stringify(next));
      return { recentlyViewedIds: next };
    }),

  // Toast
  toast: null,
  showToast: (message) => {
    const id = Date.now();
    set({ toast: { id, message } });
    setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null });
    }, 2800);
  },
}));

// Hydrate the shopping list on load
const savedGrocery = (() => {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('saveur-grocery') || '[]');
  } catch {
    return [];
  }
})();
useStore.setState({ grocery: savedGrocery });
