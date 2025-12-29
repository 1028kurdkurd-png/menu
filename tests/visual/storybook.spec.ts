import { test, expect } from '@playwright/test';

test('Homepage - visual regression', async ({ page }) => {
  await page.goto('http://localhost:4173/');
  // Wait for root container
  await page.waitForSelector('#root');
  await expect(page).toHaveScreenshot('homepage.png', { fullPage: true });
});

test('Header / Cart - visual regression', async ({ page }) => {
  await page.goto('http://localhost:4173/');
  await page.waitForSelector('header');
  const header = await page.locator('header');
  await expect(header).toHaveScreenshot('header.png');
});
