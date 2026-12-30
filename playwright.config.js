import {defineConfig} from '@playwright/test'
import {existsSync} from 'node:fs'
const baseURL='http://127.0.0.1:4173'
export default defineConfig({
  testDir:'tests',testMatch:'**/*.spec.js',workers:2,timeout:45000,
  use:{baseURL,channel:existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?'chrome':undefined},
  webServer:{command:'node tests/browser-server.js',url:baseURL}
})
