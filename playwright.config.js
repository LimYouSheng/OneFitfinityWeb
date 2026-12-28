import { defineConfig } from '@playwright/test'

const baseURL = new URL(process.env.BASE_PATH || '/', 'http://127.0.0.1:4173').href

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  reporter: 'list',
  forbidOnly: true,
  use: { baseURL, reducedMotion: 'reduce' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1366, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  },
})
