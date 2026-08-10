/**
 * V2.4 manual smoke test — NOT part of `npm test`. Exercises the
 * admin-side pieces of Staff PIN / ServiceSession / Personnel
 * attribution (PIN management, Service Sessions page, Feedback
 * attribution display, Senior Leadership read-only access) plus a
 * regression pass over other core pages.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run dev
 *   frontend: npm run dev
 *
 * Requires a seeded development database (npm run seed:development --prefix backend)
 * and at least one V2.4-attributed feedback session — the seeded dev
 * dataset already provides this (FB-2026-000001, attributed to Andrea
 * Reyes / REG-0002).
 *
 * Usage:
 *   node e2e/v24Smoke.mjs [frontendBaseUrl]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const PASSWORD = process.env.SMOKE_PASSWORD || 'Passw0rd!123';

let failures = 0;
function check(name, condition, detail = '') {
  const pass = Boolean(condition);
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'} - ${name}${detail ? ' :: ' + detail : ''}`);
}

async function login(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.fill('#email', email);
  await page.fill('#password', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {});
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  // --- Super Admin pass: PIN management, Service Sessions, Feedback attribution, core regression ---
  let page = await browser.newPage();
  await login(page, 'superadmin@fbms.test');
  check('Super Admin login reaches dashboard', page.url().includes('/dashboard'));

  await page.goto(`${BASE}/master-data/personnel`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Personnel Management', { timeout: 10000 });
  const pinBadges = await page.locator('text=PIN Set').count();
  check('Personnel page shows PIN Set badges', pinBadges > 0, `count=${pinBadges}`);
  const regenBtn = await page.locator('button[aria-label*="Regenerate Staff PIN"]').count();
  check('Personnel page has Regenerate PIN actions', regenBtn > 0, `count=${regenBtn}`);

  await page.locator('button[aria-label*="Regenerate Staff PIN"]').first().click();
  await page.waitForSelector('text=Regenerate Staff PIN?', { timeout: 5000 });
  check('Regenerate PIN dialog opens', true);
  await page.click('button:has-text("Cancel")');

  await page.goto(`${BASE}/operations/service-sessions`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Service Sessions', { timeout: 10000 });
  const sessionRows = await page.locator('table tbody tr').count();
  check('Service Sessions page renders rows', sessionRows > 0, `rows=${sessionRows}`);

  await page.goto(`${BASE}/operations/feedback`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Feedback Sessions', { timeout: 10000 });
  const servedByHeader = await page.locator('th:has-text("Served By")').count();
  check('Feedback page has Served By column', servedByHeader > 0);
  const andreaText = await page.locator('td:has-text("Andrea Reyes")').count();
  check('Feedback page shows attributed staff name', andreaText > 0, `count=${andreaText}`);

  for (const path of [
    '/master-data/organization',
    '/master-data/tablets',
    '/operations/live-monitoring',
    '/reports',
    '/administration/settings',
    '/administration/audit-logs',
  ]) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
    const bodyText = await page.locator('body').innerText();
    check(`${path} loads without error page (super_admin)`, !bodyText.includes('Something went wrong') && !bodyText.includes('404'));
  }

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Super Admin logout returns to /login', page.url().includes('/login'));
  await page.close();

  // --- Senior Leadership pass: global read-only, no PIN mutation control ---
  page = await browser.newPage();
  await login(page, 'leadership1@fbms.test');
  check('Senior Leadership login reaches dashboard', page.url().includes('/dashboard'));

  await page.goto(`${BASE}/operations/service-sessions`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Service Sessions', { timeout: 10000 });
  const deptFilter = await page.locator('[aria-label="Filter by department"]').count();
  check('Senior Leadership sees the department filter on Service Sessions (global read)', deptFilter > 0);
  const slRows = await page.locator('table tbody tr').count();
  check('Senior Leadership sees all service sessions globally', slRows > 0, `rows=${slRows}`);

  await page.goto(`${BASE}/master-data/personnel`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Personnel Management', { timeout: 10000 });
  const slRegenBtn = await page.locator('button[aria-label*="Regenerate Staff PIN"]').count();
  check('Senior Leadership has no Regenerate PIN action (read-only)', slRegenBtn === 0, `count=${slRegenBtn}`);

  await page.close();
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nV2.4 smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
