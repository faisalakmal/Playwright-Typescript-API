import { defineConfig } from '@playwright/test';
import { apiHeaders, env } from './src/utils/env.config';

export default defineConfig({
  metadata: { environment: env.TEST_ENV },
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: env.WORKERS,
  timeout: 60_000,
  expect: { timeout: 5000 },
  outputDir: 'test-results',
  reporter: [
    ['list'],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        environmentInfo: {
          TEST_ENV: env.TEST_ENV,
          BASE_URL: env.BASE_URL,
        },
      },
    ],
  ],
  use: {
    baseURL: env.BASE_URL,
    extraHTTPHeaders: apiHeaders(),
    ignoreHTTPSErrors: false,
  },
  projects: [
    { name: 'smoke', testMatch: '**/smoke/**/*.spec.ts' },
    { name: 'functional', testMatch: '**/functional/**/*.spec.ts' },
    { name: 'schema', testMatch: '**/schema/**/*.spec.ts' },
    { name: 'negative', testMatch: '**/negative/**/*.spec.ts' },
  ],
});
