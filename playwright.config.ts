import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  reporter: [['list']],
  fullyParallel: true,
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:4321' },
  // site.spec.ts runs on the browser projects; design.spec.ts on the device/viewport projects.
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } }, testIgnore: /design/ },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 800 } }, testIgnore: /design/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } }, testIgnore: /design/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } }, testIgnore: /design/ },
    // device and viewport projects: design balance only
    { name: 'iphone', testMatch: /design|visual/, use: { ...devices['iPhone 14'] } },
    { name: 'pixel', testMatch: /design|visual/, use: { ...devices['Pixel 7'] } },
    { name: 'ipad', testMatch: /design|visual/, use: { ...devices['iPad (gen 7)'] } },
    { name: 'laptop', testMatch: /design|visual/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'wide', testMatch: /design|visual/, use: { ...devices['Desktop Chrome'], viewport: { width: 2560, height: 1300 } } },
  ],
});
