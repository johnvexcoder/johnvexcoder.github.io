import { defineConfig, devices } from "@playwright/test";

// The suite runs against the static export (the same files that would be deployed), served the way
// GitHub Pages serves them. Build first: `npm run build`.
const port = Number(process.env.E2E_PORT || 4273);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // The pages animate continuously, which is costly in headless browsers that draw in software.
  // A few workers and generous timeouts keep timing-sensitive tests honest instead of flaky.
  workers: process.env.CI ? 2 : 3,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  outputDir: "test-results",
  use: { baseURL, trace: "retain-on-failure", serviceWorkers: "block" },
  webServer: { command: `node scripts/serve.mjs ${port}`, url: `${baseURL}/`, reuseExistingServer: !process.env.CI, timeout: 30_000 },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
