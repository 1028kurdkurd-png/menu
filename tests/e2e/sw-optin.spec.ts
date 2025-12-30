import { test, expect } from '@playwright/test';

// This test verifies whether a Service Worker is registered on the given host.
// Usage:
// - To verify SW is present: set TEST_HOST to the preview URL of a build with VITE_ENABLE_SW=true
// - To verify SW is absent: set TEST_HOST to a build with VITE_ENABLE_SW not enabled

const host = process.env.TEST_HOST || 'http://127.0.0.1:4173';
const expectSw = process.env.TEST_EXPECT_SW === 'true';

test('service worker registration opt-in check', async ({ page }) => {
  await page.goto(host, { waitUntil: 'load', timeout: 60000 });

  const regs = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return null;
    const r = await navigator.serviceWorker.getRegistrations();
    return r.map(x => ({ scope: x.scope, active: !!x.active }));
  });

  if (expectSw) {
    console.log('Expecting SW registrations; found:', regs);
    expect(Array.isArray(regs) && regs.length > 0).toBeTruthy();
  } else {
    console.log('Not expecting SW registrations; found:', regs);
    // If SW not supported or no registrations, that's fine
    if (regs === null) return;
    expect(regs.length).toBe(0);
  }
});