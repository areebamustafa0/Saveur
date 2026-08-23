# Saveur — Recipes worth cooking

A recipe publication and cooking companion. Tested recipes, honest timings,
serving scaling, an aisle-grouped shopping list, and a hands-free cooking mode.

Built with React 19, Vite 7, Tailwind CSS 4 and Zustand. Ships as a single
self-contained `index.html` plus a small set of PWA assets.

---

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to dist/
npm run preview  # serve the production build locally
```

> The service worker is disabled in `npm run dev` on purpose — an aggressive
> cache during development is more trouble than it is worth. Use
> `npm run preview` to test install and offline behaviour.

---

## What `npm run build` produces

```
dist/
├── index.html            ← the whole app (JS + CSS inlined)
├── manifest.webmanifest  ← PWA metadata
├── sw.js                 ← service worker (offline + install)
├── icon.svg              ← app icon
├── icon-maskable.svg     ← Android adaptive icon
└── icon-mono.svg         ← monochrome / tinted icon
```

All six files must be deployed together. `index.html` works on its own, but
without the other five the app is not installable and has no offline support.

---

## Publishing

Any static host works. **HTTPS is required** for the service worker and the
install prompt — every option below provides it free.

### Option 1 — Netlify Drop (fastest, no account setup)

1. Run `npm run build`.
2. Open <https://app.netlify.com/drop>.
3. Drag the whole `dist` folder onto the page.
4. You get a live HTTPS URL immediately.

Good for sharing a link today. Redeploying means dragging the folder again.

### Option 2 — Netlify or Vercel from Git (recommended)

Push the repo to GitHub, then connect it:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish / output directory | `dist` |
| Node version | 18 or higher |

Every push to your main branch redeploys automatically.

- Netlify: **Add new site → Import an existing project**
- Vercel: **Add New → Project** (it detects Vite and prefills the settings)

### Option 3 — Cloudflare Pages

**Workers & Pages → Create → Pages → Connect to Git.** Same build command and
output directory as above.

### Option 4 — GitHub Pages

Free, but it serves from a subdirectory (`username.github.io/saveur/`), which
breaks absolute paths. **You must set the base path first**, or the service
worker and icons will 404:

```ts
// vite.config.ts
export default defineConfig({
  base: '/saveur/',   // ← must match your repository name exactly
  plugins: [react(), tailwindcss(), viteSingleFile()],
  // ...
});
```

Then build and publish `dist/` to the `gh-pages` branch:

```bash
npm run build
npx gh-pages -d dist
```

Finally set **Settings → Pages → Source** to the `gh-pages` branch.

If you use a custom domain at the root, leave `base` alone.

---

## Custom domain

All four hosts support this under **Domain settings**. Add the DNS records they
give you (usually a `CNAME` for `www`, or `A`/`ALIAS` records for the apex) and
they issue a TLS certificate automatically within a few minutes.

---

## Verifying the install works

After deploying, open the site in Chrome and check **DevTools → Application**:

- **Manifest** — no errors, icons preview correctly
- **Service Workers** — status is *activated and is running*
- An install icon appears in the address bar

On Android, Chrome shows an "Install app" prompt. On iOS, Safari requires
**Share → Add to Home Screen** — Apple has never supported automatic prompts.

To test offline: load the site, tick **Offline** in the Application panel, and
refresh. The shell and any images you have already viewed will still load.

---

## Shipping an update

The service worker caches the app shell, so bump the cache version whenever you
deploy or returning visitors may keep the old build for a while:

```js
// public/sw.js
const CACHE_VERSION = 'saveur-v2';  // ← increment this
```

The worker then clears the previous caches and reloads clients once.

---

## Recommended cleanup before you publish

Ten packages are listed in `package.json` but not imported anywhere. They do not
reach the bundle (Vite tree-shakes them), but they slow `npm install` and widen
your dependency surface. Safe to remove:

```bash
npm uninstall axios @tanstack/react-query embla-carousel-react \
  embla-carousel-autoplay framer-motion react-hot-toast \
  react-router-dom sonner clsx tailwind-merge
```

Run `npm run build` afterwards to confirm nothing broke.

You may also want to set a real name and version in `package.json` — it is
currently the scaffold default (`react-vite-tailwind`, `0.0.0`).

---

## Recipe data

- **In-house recipes** (`src/data/recipes.ts`) — written and tested here. These
  carry verified prep/cook splits, difficulty, nutrition and cook's notes.
- **Wider library** — loaded at runtime from
  [TheMealDB](https://www.themealdb.com) using their public demo key.

External recipes deliberately **omit** fields we cannot verify rather than
inventing them, so a card will never show a fabricated rating or cook time.

If you expect real traffic, request a supporter key from TheMealDB and swap it
into `API_BASE` in `src/services/mealDb.ts`. The shared demo key is rate-limited
and not intended for production.

---

## Known limitations

**Recipes are not individually crawlable.** A recipe opens as a modal rather
than its own URL. Page titles, meta descriptions and `Recipe` JSON-LD all update
correctly, but search engines cannot index recipes separately. If organic search
matters, moving recipes onto real routes with React Router is the single highest
-value change — it is a structural job, not a tweak.

**Icons are SVG, not PNG.** Sharp at every size and they keep the build to six
files, but a few older Android builds and some link-preview scrapers prefer
raster. Add PNG exports at 192×192 and 512×512 to `public/` if that matters.

**No backend.** Saved recipes, collections, the shopping list, the meal plan and
theme all live in `localStorage`. They persist on that device and browser only —
they do not sync, and clearing site data clears them.

---

## Project structure

```
src/
├── components/
│   ├── brand/          SaveurMark, SplashScreen
│   ├── Header.tsx      desktop nav, search, theme
│   ├── MobileTabBar.tsx    Home · Explore · Search · Saved
│   ├── RecipeCard.tsx  standard / featured / compact variants
│   ├── RecipeDetail.tsx    recipe view, scaling, timers
│   ├── CookMode.tsx    full-screen step-by-step
│   └── ...
├── pages/              Home, Discover, Recipes, Categories, …
├── data/
│   ├── recipes.ts      in-house tested recipes
│   └── catalog.ts      categories, collections, filters, sorting
├── services/
│   ├── mealDb.ts       TheMealDB fetch + normalise
│   └── pwa.ts          service worker registration
├── store/useStore.ts   Zustand, persisted to localStorage
└── index.css           design tokens, buttons, chips, animation
```

Colours, radii, typography, shadows and button styles are all defined once in
`src/index.css` under `@theme`. Change a token there and it updates everywhere.
