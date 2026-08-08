/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Drives the login → dashboard → logout flow in a real browser using
 * Playwright pointed at the machine's already-installed Chrome
 * (`channel: 'chrome'`), so it needs no bundled-browser download.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/smoke.mjs [frontendBaseUrl]
 *   (defaults to http://localhost:5173)
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const EMAIL = process.env.SMOKE_EMAIL || 'superadmin@fbms.test';
const PASSWORD = process.env.SMOKE_PASSWORD || 'Passw0rd!123';

let failures = 0;

function check(name, condition, detail = '') {
  const pass = Boolean(condition);
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'} - ${name}${detail ? ' :: ' + detail : ''}`);
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();

try {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  check('Login page loads', await page.locator('#email').isVisible());

  await page.fill('#email', EMAIL);
  await page.fill('#password', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {});
  check('Valid seeded login reaches /dashboard', page.url().includes('/dashboard'), page.url());

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'), page.url());
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nSmoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
