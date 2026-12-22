import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3200);
const baseURL = `http://127.0.0.1:${PORT}`;

/**
 * E2E-Tests laufen gegen den Production-Build (`npm run build` zuerst).
 * Standardmäßig wird das von Playwright verwaltete Chromium verwendet:
 *   npx playwright install chromium
 * Auf Windows kann alternativ das installierte Edge genutzt werden:
 *   $env:PLAYWRIGHT_CHANNEL="msedge"; npm run test:e2e
 */
const edgeChannel =
  process.env.PLAYWRIGHT_CHANNEL === "msedge" ? "msedge" : undefined;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    baseURL,
    ...(edgeChannel ? { channel: edgeChannel } : {}),
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
    viewport: { width: 1280, height: 900 },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
    env: {
      PORT: String(PORT),
    },
  },
});
