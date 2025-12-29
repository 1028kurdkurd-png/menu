Development notes

- Admin password can be configured via environment variable `VITE_ADMIN_PASSWORD`. Default: `admin123` (local dev only).
- Useful commands:
  - `npm run dev` — start vite dev server
  - `npm run dev:node` — start vite directly via node (useful on Windows)
  - `npm run build` — build production assets
  - `npm run preview` — serve built `dist` locally
  - `npm run lint` — run ESLint
  - `npx vitest run --reporter=dot --run` — run unit tests locally
  - `npx playwright test --reporter=list` — run e2e tests locally

Local CI notes:
- To simulate CI locally you can use `act` (https://github.com/nektos/act) to run the GitHub Actions workflow.
- The CI workflow is configured to run Vitest and Playwright; ensure you have `npx playwright install --with-deps` run locally first to install browsers.

