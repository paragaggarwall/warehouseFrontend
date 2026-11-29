import { defineConfig, devices } from '@playwright/test'

// Optional local .env file. Variables already set in the shell take priority.
try {
  process.loadEnvFile('.env')
} catch {
  // No .env file: everything comes from the shell.
}

// On failure Playwright can save a snapshot of the page, which contains typed field
// values, passwords included. This switches that snapshot off.
process.env.PLAYWRIGHT_NO_COPY_PROMPT = '1'

export default defineConfig({
  testDir: './e2e',
  // The tests share one warehouse, so they run one at a time.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    [
      'json',
      {
        outputFile: process.env.PLAYWRIGHT_JSON_OUTPUT_FILE || 'playwright-report/results.json',
      },
    ],
  ],
  use: {
    baseURL: process.env.UI_BASE_URL || process.env.BASE_URL || 'http://127.0.0.1:5173',
    actionTimeout: 10_000,
    // Traces record request bodies, including passwords. Turn on only when debugging.
    trace: 'off',
  },
  // The UI and API must already be running; there is deliberately no webServer entry.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
