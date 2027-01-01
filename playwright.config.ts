import { defineConfig, devices } from '@playwright/test';

const live = process.env.E2E_BASE_URL;

// Runs against the built page, or against the live one when E2E_BASE_URL is set.
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  // Each worker is a whole browser; a laptop with other work open runs out of memory with two.
  workers: process.env.CI ? 2 : 1,
  timeout: 20_000,
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    actionTimeout: 5_000,
    // BROWSER_CHANNEL=chrome uses an installed browser instead of downloading Playwright's.
    channel: process.env.BROWSER_CHANNEL,
    baseURL: live ?? 'http://localhost:4517',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: live
    ? undefined
    : { command: 'npm run preview -- --port 4517 --strictPort', url: 'http://localhost:4517', reuseExistingServer: false },
});
