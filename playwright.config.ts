import { defineConfig, devices } from "@playwright/test";
import type { TerminalVariant } from "./e2e/fixtures";

const PORT = Number(process.env.E2E_PORT ?? 3090);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig<{ terminalVariant: TerminalVariant }>({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  // The dev server compiles modules on demand, so keep parallelism modest.
  workers: process.env.CI ? 2 : 3,
  retries: process.env.CI ? 1 : 0,
  // CI: inline GitHub annotations + an HTML report uploaded on failure
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: BASE_URL,
    actionTimeout: 20_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    // Each layout runs twice: with the default xterm.js terminal and with the
    // React terminal behind `?terminal=next` (see src/lib/featureFlags.ts).
    ...(["classic", "next"] as const).flatMap((terminalVariant) => {
      const suffix = terminalVariant === "next" ? "-next-terminal" : "";
      return [
        {
          name: `desktop${suffix}`,
          testIgnore: /mobile\.spec\.ts/,
          use: {
            ...devices["Desktop Chrome"],
            viewport: { width: 1440, height: 900 },
            terminalVariant,
          },
        },
        {
          name: `mobile${suffix}`,
          testMatch: /mobile\.spec\.ts/,
          // iPhone 13 viewport/touch/UA, but run on Chromium (no WebKit download needed)
          use: {
            ...devices["iPhone 13"],
            browserName: "chromium" as const,
            terminalVariant,
          },
        },
      ];
    }),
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
