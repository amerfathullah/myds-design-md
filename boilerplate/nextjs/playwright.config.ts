import { defineConfig, devices } from "@playwright/test";

// Its own port, so the tests never run against a development server
const port = 3100;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  // The production build, as visitors get it
  webServer: {
    command: `npm run build && npm run start -- --port ${port}`,
    port,
    timeout: 180_000,
  },
});
