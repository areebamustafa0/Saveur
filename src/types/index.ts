/** Local cooking preferences, stored in this browser only. No account. */
export interface UserProfile {
  cookingSkill: 'Beginner' | 'Intermediate' | 'Advanced' | 'Master Chef';
  householdSize: number;
  preferredCookingTime: number;
  favoriteCuisines: string[];
  dietaryPreferences: string[];
  allergies: string[];
  avoidIngredients: string[];
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  image: string;
  images: string[];
  videoUrl?: string;
  chef: Chef;
  ratings: number;
  reviews: number;
  cookingTime: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: Ingredient[];
  instructions: Instruction[];
  tags: string[];
  cuisine: string;
  category: string;
  dietType: string[];
  isPremium?: boolean;
  isSponsored?: boolean;
  createdAt: Date;
  liked: boolean;
  saved: boolean;
  likes: number;
  source?: 'local' | 'themealdb';
  slug?: string;
  prepTime?: number;
  cookTime?: number;
  notes?: string[];
  equipment?: string[];
  substitutions?: { original: string; substitute: string }[];
  season?: 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'All Year';
  cookedCount?: number;
}

export interface Chef {
  id: string;
  name: string;
  avatar: string;
  verified: boolean;
  followers: number;
  bio?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category?: 'Produce' | 'Dairy & Eggs' | 'Meat & Seafood' | 'Pantry' | 'Spices & Oils' | 'Bakery' | 'Other';
  checked?: boolean;
}

export interface Instruction {
  step: number;
  title: string;
  description: string;
  image?: string;
  timer?: number;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  color?: string;
  recipeCount?: number;
}

export interface CustomCollection {
  id: string;
  title: string;
  description: string;
  recipeIds: string[];
  isPrivate?: boolean;
  coverImage?: string;
  createdAt: string;
}

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface DayMealSlot {
  breakfast?: Recipe | null;
  lunch?: Recipe | null;
  dinner?: Recipe | null;
  snack?: Recipe | null;
}

export type WeeklyMealPlan = Record<DayOfWeek, DayMealSlot>;

export interface GroceryItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  recipeId?: string;
  category: 'Produce' | 'Dairy & Eggs' | 'Meat & Seafood' | 'Pantry' | 'Spices & Oils' | 'Bakery' | 'Other';
  checked: boolean;
  isCustom?: boolean;
}

export interface RecipeReview {
  id: string;
  recipeId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  date: string;
  helpfulCount: number;
  cookedThis?: boolean;
  userPhoto?: string;
}

export type RouteName =
  | 'home'
  | 'discover'
  | 'recipes'
  | 'categories'
  | 'collections'
  | 'meal-planner'
  | 'grocery'
  | 'saved'
  | 'profile'
  | 'about';
