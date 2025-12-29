CI run and patch instructions

What I changed:
- Added Playwright e2e run and Playwright cache to `.github/workflows/ci.yml`.
- Added a diagnostics step and Playwright report upload on failure.
- Added Vitest JUnit reporting to `vitest.config.ts` and CI upload step for `test-results/junit.xml`.

Local verification performed:
- `npx vitest run --reporter=dot --run` — all unit tests passed locally.
- `npx playwright test --reporter=list` — all e2e tests passed locally.

How to push these changes (if you have push access):
1. Add your remote (if not set):
   git remote add origin <YOUR_REPO_URL>
2. Push the branch:
   git push -u origin ci/playwright-e2e
3. Open a PR on GitHub and wait for CI to run.

If you cannot push, you can apply the patch file created at `patches/ci-playwright-e2e.patch`:
1. git apply patches/ci-playwright-e2e.patch
2. git add . && git commit -m "Apply CI and test changes"
3. git push -u origin ci/playwright-e2e

Debugging CI failures:
- You can run the CI debug workflow manually in GitHub: go to **Actions → CI Debug → Run workflow** to reproduce CI steps in the runner and collect artifacts (Vitest JUnit, Playwright report).
- Locally, you can run the same steps with the helper script:
  - `npm run ci:debug`  # runs install, build, Vitest, installs Playwright browsers and runs Playwright tests (non-fatal on error)

Notes:
- The workflow will run `npx playwright install --with-deps` in CI which should install needed browsers.
- If CI fails on Playwright, the workflow will upload diagnostic info and any Playwright report artifacts to help debug.
