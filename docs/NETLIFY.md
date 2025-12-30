# Deploying to Netlify

This project includes a `netlify.toml` and `public/_redirects` to support SPA routing.

Quick steps:

1. Push your repo to GitHub.
2. In Netlify, click "New site from Git" and connect your GitHub repo.
3. Set **Build command** to `npm run build` and **Publish directory** to `dist`.
4. (Optional) Add an environment variable `VITE_ENABLE_SW=true` in Netlify's Site settings → Build & deploy → Environment to enable the service worker in production.

Troubleshooting:

- If you see a blank page after deploy, open Chrome DevTools → Application → Service Workers and unregister any service workers.
- Check **Caches** and **IndexedDB** and remove stale entries if needed.
- In Console run: `localStorage.removeItem('sw_auto_fix_done'); __runAutoFix(true);` — this will clear SW/caches/IndexedDB and reload the page.

Testing tips:

- Enable Deploy Previews in Netlify and verify preview URLs with the included Playwright tests.
- The repo includes `tests/e2e/debug-smoke.spec.ts` which captures SW, caches and indexedDB state and helps diagnosing blank page issues.