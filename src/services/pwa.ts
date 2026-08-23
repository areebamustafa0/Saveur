/**
 * Progressive-web-app wiring.
 *
 * The manifest and icons are real files in `public/`, linked from index.html —
 * browsers reject Blob-URL manifests when deciding whether an app is
 * installable, so they cannot be generated at runtime.
 *
 * All this module does is register the service worker, which is the other
 * requirement for an install prompt (and gives us offline support).
 */

const env = (import.meta as unknown as { env?: { DEV?: boolean; BASE_URL?: string } }).env ?? {};
const BASE = env.BASE_URL ?? '/';

let refreshing = false;

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  // The dev server does not serve `public/sw.js` from the same path the
  // production build does, and an aggressive cache there is unhelpful anyway.
  if (env.DEV) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${BASE}sw.js`, { scope: BASE }).catch(() => {
      /* Offline support is an enhancement — the site works without it. */
    });
  });

  // When a new worker takes over, reload once so the user sees the new build.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}
