import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;

// Two groups. "parallel" holds tests that only touch their own browser state.
// "isolated" runs afterwards on one worker, for tests that use something every
// run shares: here, the contact endpoint that sits in front of a mail account.
// Tag those tests with @isolated.
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90_000,
  expect: { timeout: 3000 },
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // Lets headless Chromium draw WebGL without a GPU.
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  projects: [
    { name: "parallel", grepInvert: /@isolated/, use: { ...devices["Desktop Chrome"] } },
    {
      name: "isolated",
      grep: /@isolated/,
      dependencies: ["parallel"],
      fullyParallel: false,
      workers: 1,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
