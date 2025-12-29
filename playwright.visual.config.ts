import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/visual',
  timeout: 30_000,
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 }
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4173',
    timeout: 120_000,
    reuseExistingServer: process.env.CI ? false : true
  }
});
