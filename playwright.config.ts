import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3090);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  // The dev server compiles modules on demand, so keep parallelism modest.
  workers: process.env.CI ? 1 : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: BASE_URL,
    actionTimeout: 20_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /mobile\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile",
      testMatch: /mobile\.spec\.ts/,
      // iPhone 13 viewport/touch/UA, but run on Chromium (no WebKit download needed)
      use: { ...devices["iPhone 13"], browserName: "chromium" },
    },
  ],
  // Reuses an already-running `npm run dev`; starts one otherwise.
  // Set E2E_BASE_URL to test something else (e.g. a `wrangler dev` prod build).
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "npm run dev",
        url: `${BASE_URL}/boot-up`,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
