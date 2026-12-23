import { defineConfig } from '@playwright/test';
export default defineConfig({
  timeout: 60000,
  testDir: 'e2e',
  testMatch: '**/*.pw.ts',
  use: {
    baseURL: 'http://localhost:4173',
    channel: process.env.CI ? 'chromium' : 'chrome',
    viewport: { width: 1366, height: 768 },
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
