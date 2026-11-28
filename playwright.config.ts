import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  timeout: 45_000,
  expect: { timeout: 8_000 },
  use: {
    baseURL: process.env.WUI_BASE_URL ?? "http://127.0.0.1:4317",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "dark",
    reducedMotion: "no-preference",
  },
  webServer: process.env.WUI_BASE_URL
    ? undefined
    : {
        command: "pnpm --filter @wirtualize/docs exec vite --host 127.0.0.1 --port 4317 --bypass-lock",
        url: "http://127.0.0.1:4317",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    {
      name: "compact",
      use: { ...devices["Desktop Chrome"], viewport: { width: 560, height: 900 } },
      testMatch: /responsive\.spec\.ts/,
    },
  ],
})
