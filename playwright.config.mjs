import { defineConfig } from '@playwright/test'

export default defineConfig({
 testDir:'./tests/browser',
 fullyParallel:true,
 forbidOnly:!!process.env.CI,
 retries:process.env.CI?1:0,
 workers:2,
 timeout:20000,
 reporter:process.env.CI?'github':'list',
 use:{baseURL:'http://127.0.0.1:4100',browserName:'chromium',trace:'retain-on-failure'},
 projects:[
  {name:'desktop',use:{viewport:{width:1280,height:900}}},
  {name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}
 ],
 webServer:{command:'npm run workshop',url:'http://127.0.0.1:4100',reuseExistingServer:!process.env.CI}
})
