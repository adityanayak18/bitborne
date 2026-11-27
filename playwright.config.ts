import { defineConfig, devices } from '@playwright/test';

/** Smoke tests: every page at phone and desktop size, against the built site (npm run build first). */
export default defineConfig({
  testDir: 'e2e',
  // GitHub's machines draw the 3D village without a graphics card: give them more time, one test at a time.
  timeout: process.env.CI ? 240_000 : 60_000,
  expect: { timeout: process.env.CI ? 30_000 : 5_000 },
  workers: process.env.CI ? 1 : undefined,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  webServer: { command: 'node e2e/serve.mjs', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'small-phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
  ],
});
