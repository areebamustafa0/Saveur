import { UserProfile, RecipeReview, CustomCollection } from '../types';

/** Sensible starting preferences. Stored locally and editable by the reader. */
export const initialUserProfile: UserProfile = {
  cookingSkill: 'Intermediate',
  householdSize: 4,
  preferredCookingTime: 30,
  favoriteCuisines: ['Italian', 'Pakistani', 'Mediterranean', 'Thai'],
  dietaryPreferences: ['High-Protein'],
  allergies: [],
  avoidIngredients: [],
};

export const initialReviews: RecipeReview[] = [
  {
    id: 'rev_1',
    recipeId: 'r1',
    userName: 'Claire Beaumont',
    userAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=120&h=120',
    rating: 5,
    comment: 'Made this for Thursday night dinner — absolute perfection. Pounding the breasts thin really is the key. The sauce was restaurant-quality!',
    date: '3 days ago',
    helpfulCount: 24,
    cookedThis: true,
  },
  {
    id: 'rev_2',
    recipeId: 'r1',
    userName: 'Chef Julian Vance',
    userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=120&h=120',
    rating: 5,
    comment: 'Substituted heavy cream with full-fat coconut milk for a friend who is dairy sensitive. Still turned out rich and luxurious!',
    date: '1 week ago',
    helpfulCount: 18,
    cookedThis: true,
  },
  {
    id: 'rev_3',
    recipeId: 'r2',
    userName: 'Matteo Ricci',
    userAvatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=120&h=120',
    rating: 5,
    comment: 'Finally a Carbonara recipe that warns people OFF putting cream in it! Real Roman technique. Squeezing egg pasta water in off the heat makes it smooth.',
    date: '2 weeks ago',
    helpfulCount: 42,
    cookedThis: true,
  },
  {
    id: 'rev_4',
    recipeId: 'r7',
    userName: 'Farhan Zaidi',
    userAvatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=120&h=120',
    rating: 5,
    comment: 'The bhuno instructions here are 100% authentic. Getting that oil slick to separate at high flame is what separates real karahi from soup!',
    date: 'Yesterday',
    helpfulCount: 31,
    cookedThis: true,
  },
];

export const initialCustomCollections: CustomCollection[] = [
  {
    id: 'usr_col_1',
    title: 'Weeknight Dinners',
    description: 'Reliable, delicious recipes ready in 35 minutes or less.',
    recipeIds: ['r1', 'r2', 'r3'],
    coverImage: 'https://images.pexels.com/photos/9760210/pexels-photo-9760210.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=400',
    createdAt: 'Jan 2024',
  },
  {
    id: 'usr_col_2',
    title: 'Weekend Feasts & Biryani',
    description: 'Slow-cooked curries and aromatic rice dishes for family gatherings.',
    recipeIds: ['r5', 'r7', 'r8'],
    coverImage: 'https://images.pexels.com/photos/28674660/pexels-photo-28674660.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=400',
    createdAt: 'Feb 2024',
  },
];
