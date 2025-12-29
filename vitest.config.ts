import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    reporters: [
      'default',
      ['junit', { outputFile: 'test-results/junit.xml' }]
    ]
  }
});
