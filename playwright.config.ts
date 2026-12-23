import { defineConfig, devices } from '@playwright/test';

// A port of its own: 5173 is where `npm run dev` lives, and the tests must never end up on some other app already using it.
const port = 5199;
const url = `http://localhost:${port}`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: url,
    // Runs in the Chrome already installed on this machine. To use Playwright's own Chromium instead,
    // delete this line and run `npx playwright install chromium`.
    channel: 'chrome',
    // GitHub's machines have no graphics chip. Chrome runs WebGL in software there, and skips the painting itself:
    // that is the slow part, and no test looks at the picture.
    launchOptions: { args: process.env.CI ? ['--enable-unsafe-swiftshader', '--disable-gl-drawing-for-tests'] : [] },
  },
  webServer: {
    command: `npm run dev -- --port ${port} --strictPort`,
    url,
    reuseExistingServer: false,
  },
});
