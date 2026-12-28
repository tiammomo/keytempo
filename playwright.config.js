import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5238'
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    launchOptions: { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined },
  },
  webServer: { command: 'node scripts/serve.mjs -port 5238', url: baseURL },
})
