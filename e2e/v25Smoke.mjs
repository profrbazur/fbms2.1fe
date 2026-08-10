/**
 * V2.5 manual smoke test — NOT part of `npm test`. Exercises the
 * Service Quality Dimensions + Management Heatmaps feature: the
 * Survey Management category selector/badge, the Reports "Service
 * Quality" tab (summary cards + Office x Category heatmap, Super
 * Admin vs. Department Head scoping), the Senior Leadership Dashboard
 * Service Quality section, and a regression pass over other core
 * pages.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run dev
 *   frontend: npm run dev
 *
 * Requires a seeded development database (npm run seed:development --prefix backend).
 *
 * Usage:
 *   node e2e/v25Smoke.mjs [frontendBaseUrl]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const PASSWORD = process.env.SMOKE_PASSWORD || 'Passw0rd!123';

let failures = 0;
const consoleErrors = [];

function check(name, condition, detail = '') {
  const pass = Boolean(condition);
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'} - ${name}${detail ? ' :: ' + detail : ''}`);
}

async function waitVisible(locator, timeout = 8000) {
  return locator
    .first()
    .waitFor({ state: 'visible', timeout })
    .then(() => true)
    .catch(() => false);
}

async function login(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.fill('#email', email);
  await page.fill('#password', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {});
}

async function logout(page) {
  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(err.message));

try {
  // --- Super Admin: Survey Management category selector/badge ---
  await login(page, 'superadmin@fbms.test');
  check('Super Admin login reaches dashboard', page.url().includes('/dashboard'));

  await page.goto(`${BASE}/master-data/surveys`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Edit Registrar Office Feedback/i }).click();
  await page.waitForTimeout(500);
  check(
    'Registrar survey question preview shows Service Quality category badges',
    (await page.getByText(/Courtesy|Clarity|Waiting Time/i).count()) > 0,
  );

  // --- Reports: Service Quality tab, Super Admin (institution-wide, heatmap visible) ---
  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Service Quality' }).click();
  await page.waitForTimeout(400);

  check('Courtesy summary card visible', await waitVisible(page.getByText('Courtesy')));
  check('Clarity summary card visible', await waitVisible(page.getByText('Clarity')));
  check('Waiting Time summary card visible', await waitVisible(page.getByText('Waiting Time')));
  check('Overall summary card visible', await waitVisible(page.getByText('Overall')));
  check('Office x Service Quality Category heatmap visible for Super Admin', await waitVisible(page.getByText('Office x Service Quality Category')));
  check('Heatmap shows Registrar row', (await page.getByRole('cell', { name: 'Registrar' }).count()) > 0);
  check('Heatmap shows Library row', (await page.getByRole('cell', { name: 'Library' }).count()) > 0);
  check(
    'No invented KPI/threshold labels anywhere on the Service Quality tab',
    !/Below Target|Above Target|>Good<|>Bad</i.test(await page.locator('body').innerText()),
  );

  await logout(page);

  // --- Senior Leadership: institution-wide read-only Service Quality section on Dashboard ---
  await login(page, 'leadership1@fbms.test');
  check('Senior Leadership login reaches dashboard', page.url().includes('/dashboard'));
  check('Senior Leadership dashboard shows Service Quality section', await waitVisible(page.getByText('Office x Service Quality Category')));
  check(
    'No invented KPI/threshold labels on Senior Leadership dashboard',
    !/Below Target|Above Target|>Good<|>Bad</i.test(await page.locator('body').innerText()),
  );
  await logout(page);

  // --- Department Head (Registrar): scoped Service Quality, no cross-department heatmap ---
  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Service Quality' }).click();
  await page.waitForTimeout(400);
  check('Department Head sees Service Quality summary cards', await waitVisible(page.getByText('Courtesy')));
  check(
    'Department Head does not see the Office x Service Quality Category heatmap',
    (await page.getByText('Office x Service Quality Category').count()) === 0,
  );
  await logout(page);

  // --- Regression pass over other core pages (Super Admin) ---
  await login(page, 'superadmin@fbms.test');
  for (const path of [
    '/master-data/organization',
    '/master-data/personnel',
    '/master-data/tablets',
    '/operations/service-sessions',
    '/operations/feedback',
    '/operations/live-monitoring',
    '/administration/settings',
    '/administration/audit-logs',
  ]) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
    const bodyText = await page.locator('body').innerText();
    check(`${path} loads without error page (super_admin)`, !bodyText.includes('Something went wrong') && !bodyText.includes('404'));
  }
  await logout(page);

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nV2.5 smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
