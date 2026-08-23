import { useEffect, useState } from 'react';
import { useStore, resolveTheme } from './store/useStore';
import { recipes as seedRecipes } from './data/catalog';
import Header from './components/Header';
import Footer from './components/Footer';
import MobileTabBar from './components/MobileTabBar';
import SearchOverlay from './components/SearchOverlay';
import Toast from './components/Toast';
import RecipeDetail from './components/RecipeDetail';
import OnboardingModal from './components/OnboardingModal';
import SplashScreen from './components/brand/SplashScreen';
import { registerServiceWorker } from './services/pwa';

import Home from './pages/Home';
import Discover from './pages/Discover';
import Recipes from './pages/Recipes';
import Categories from './pages/Categories';
import Collections from './pages/Collections';
import MealPlanner from './pages/MealPlanner';
import Grocery from './pages/Grocery';
import Saved from './pages/Saved';
import Profile from './pages/Profile';
import About from './pages/About';

const META: Record<string, { title: string; description: string }> = {
  home: {
    title: 'Saveur — Recipes worth cooking',
    description:
      'A small recipe publication for people who cook. Tested methods, honest timings and food worth sitting down for.',
  },
  discover: {
    title: 'Discover & Search — Saveur',
    description: 'Search recipes by ingredient, diet, cooking time or cuisine.',
  },
  recipes: {
    title: 'All recipes — Saveur',
    description: 'Browse and filter every recipe by category, diet and cooking time.',
  },
  categories: {
    title: 'Recipe categories — Saveur',
    description: 'Browse recipes by ingredient, course and cooking time.',
  },
  collections: {
    title: 'Recipe collections — Saveur',
    description: 'Curated recipe collections for weeknights, gatherings and everything between.',
  },
  'meal-planner': {
    title: 'Weekly meal planner — Saveur',
    description: 'Plan your week and build a shopping list from your planned meals.',
  },
  grocery: {
    title: 'Shopping list — Saveur',
    description: 'Ingredients grouped by aisle so shopping takes one pass.',
  },
  saved: {
    title: 'Saved recipes — Saveur',
    description: 'The recipes you have saved to cook later.',
  },
  profile: {
    title: 'Your kitchen — Saveur',
    description: 'Cooking preferences, collections and saved recipes kept on this device.',
  },
  about: {
    title: 'About — Saveur',
    description: 'How Saveur writes, tests and publishes its recipes.',
  },
};

const setMeta = (name: string, content: string, attr: 'name' | 'property' = 'name') => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export default function App() {
  const { theme, activeTab, setRecipes, recipes, loadRecipeCatalog, selectedRecipe } = useStore();

  const splashSeen = () => {
    try {
      return sessionStorage.getItem('saveur-splash-seen') === '1';
    } catch {
      return false;
    }
  };
  const [splashLeaving, setSplashLeaving] = useState(false);
  const [splashDone, setSplashDone] = useState(splashSeen);

  useEffect(() => {
    if (recipes.length === 0) setRecipes(seedRecipes);
  }, [recipes.length, setRecipes]);

  /* Drive the `dark:` variant from a class, not the OS media query directly,
     so a pinned preference always beats the system setting. */
  useEffect(() => {
    const apply = () => {
      const mode = resolveTheme(theme);
      document.documentElement.classList.toggle('dark', mode === 'dark');
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', mode === 'dark' ? '#17140F' : '#FAF7F0');
    };
    apply();

    // While following the system, react to the OS flipping mid-session.
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  /* Brief branded launch — dismissed as soon as the catalog is usable. */
  useEffect(() => {
    if (recipes.length === 0 || splashDone) return;
    const leave = setTimeout(() => setSplashLeaving(true), 700);
    const drop = setTimeout(() => {
      setSplashDone(true);
      try {
        sessionStorage.setItem('saveur-splash-seen', '1');
      } catch {
        /* storage unavailable — splash will simply show next load */
      }
    }, 1100);
    return () => {
      clearTimeout(leave);
      clearTimeout(drop);
    };
  }, [recipes.length, splashDone]);

  useEffect(() => {
    loadRecipeCatalog();
  }, [loadRecipeCatalog]);

  /* Offline support + the other half of the install criteria. */
  useEffect(() => {
    registerServiceWorker();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  /* Page-level SEO. A recipe view takes precedence while open. */
  useEffect(() => {
    const base = META[activeTab] ?? META.home;
    const title = selectedRecipe ? `${selectedRecipe.title} — Saveur` : base.title;
    const description = selectedRecipe ? selectedRecipe.description.slice(0, 155) : base.description;

    document.title = title;
    setMeta('description', description);
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:type', selectedRecipe ? 'article' : 'website', 'property');
    if (selectedRecipe?.image) setMeta('og:image', selectedRecipe.image, 'property');
  }, [activeTab, selectedRecipe]);

  return (
    <div className="min-h-screen flex flex-col bg-paper dark:bg-night text-ink dark:text-paper">
      {!splashDone && <SplashScreen leaving={splashLeaving} />}

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[80] focus:top-3 focus:left-3 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-ink focus:text-paper focus:text-[14px] focus:font-semibold"
      >
        Skip to content
      </a>

      <Header />

      <main id="main" key={activeTab} className="fade flex-1">
        {activeTab === 'home' && <Home />}
        {activeTab === 'discover' && <Discover />}
        {activeTab === 'recipes' && <Recipes />}
        {activeTab === 'categories' && <Categories />}
        {activeTab === 'collections' && <Collections />}
        {activeTab === 'meal-planner' && <MealPlanner />}
        {activeTab === 'grocery' && <Grocery />}
        {activeTab === 'saved' && <Saved />}
        {activeTab === 'profile' && <Profile />}
        {activeTab === 'about' && <About />}
      </main>

      <Footer />

      <MobileTabBar />

      <SearchOverlay />
      <Toast />
      <RecipeDetail />
      <OnboardingModal />
    </div>
  );
}
