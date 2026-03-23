const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
chromium.use(stealth);
const fs = require('fs');
require('dotenv').config();

const COOKIES_PATH = './cookies.json';

async function login() {
  const browser = await chromium.launch({ headless: false }); // Set to false to see the process or handle 2FA
  const context = await browser.newContext();

  // Load existing cookies if they exist
  if (fs.existsSync(COOKIES_PATH)) {
    const cookies = JSON.parse(fs.readFileSync(COOKIES_PATH, 'utf-8'));
    await context.addCookies(cookies);
  }

  const page = await context.newPage();
  await page.goto('https://www.linkedin.com/login');

  // Check if we are already logged in
  if (page.url().includes('feed')) {
    console.log('Already logged in via cookies.');
    return { browser, page, context };
  }

  // Perform login
  console.log('Logging in...');
  await page.fill('#username', process.env.LINKEDIN_EMAIL);
  await page.fill('#password', process.env.LINKEDIN_PASSWORD);
  await page.click('button[type="submit"]');

  // Wait for login or 2FA
  await page.waitForURL(/feed|checkpoint/, { timeout: 60000 });

  if (page.url().includes('checkpoint')) {
    console.log('2FA/Verification required. Please solve it in the browser window.');
    await page.waitForURL(/feed/, { timeout: 120000 });
  }

  // Save cookies for next time
  const cookies = await context.cookies();
  fs.writeFileSync(COOKIES_PATH, JSON.stringify(cookies, null, 2));
  console.log('Login successful and cookies saved.');

  return { browser, page, context };
}

module.exports = { login };
