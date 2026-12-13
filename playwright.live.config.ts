import { defineConfig, devices } from "@playwright/test";

// Production integration tests. They load the real site and let Google's tag talk to Google, so they
// send a small number of real analytics hits. Never run in CI or by `npm run validate`; start them by
// hand with `npm run test:live` when the owner has authorised a test session.
export default defineConfig({
  testDir: "tests/live",
  workers: 1,
  retries: 0,
  timeout: 180_000,
  expect: { timeout: 20_000 },
  reporter: [["list"]],
  outputDir: "live-results/artifacts",
  use: { baseURL: "https://johnvexcoder.github.io", serviceWorkers: "block", trace: "off" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
