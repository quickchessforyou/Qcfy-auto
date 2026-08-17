import { defineConfig, devices } from '@playwright/test';
import { config as dotenvConfig } from 'dotenv';
import path from 'path';

dotenvConfig({ path: path.resolve(__dirname, '.env'), quiet: true });

/**
 * QuickChess4U E2E suite — target is the live app, not a local dev server.
 * BASE_URL / API_URL / TEST_ENV / TEST_USER_EMAIL / TEST_USER_PASSWORD come from `.env`
 * (see `.env.example`). There is no `webServer` entry: we never boot the app locally,
 * we only drive https://quickchessforyou.com (or whatever BASE_URL is pointed at).
 */
export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results',
  globalSetup: require.resolve('./tests/support/global-setup.ts'),

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
    ['list'],
  ],

  use: {
    baseURL: process.env.BASE_URL || 'https://quickchessforyou.com',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // Device coverage driven directly by Test-Plan/QCFY-8th Milestone.xlsx
  // ("Milestone 8 Test Cases" R44-R46, "UI test cases" sheet: Android / iPhone / iPad).
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 13'] } },
    { name: 'tablet', use: { ...devices['iPad Pro 11'] } },
  ],
});
