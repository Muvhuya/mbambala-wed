import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir:'./tests', testMatch:'*.spec.ts', workers:1, timeout:60000,
  use:{baseURL:'http://127.0.0.1:4181',browserName:'chromium',channel:process.env.WEDDING_TEST_BROWSER || 'chrome',reducedMotion:'reduce'},
  webServer:{command:'node scripts/test-server.mjs',url:'http://127.0.0.1:4181',reuseExistingServer:false,timeout:90000,gracefulShutdown:{signal:'SIGTERM',timeout:5000}}
})
