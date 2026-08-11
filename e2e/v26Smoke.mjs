/**
 * V2.6 manual smoke test — NOT part of `npm test`. Exercises the
 * Service / Transaction Types feature: Organization > Service Types
 * management (list/create/edit/department-lock), Reports > Service
 * Types breakdown tab, Feedback list/detail Service Type attribution
 * display, and a regression pass over other core pages.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run dev
 *   frontend: npm run dev
 *
 * Requires a seeded development database (npm run seed:development --prefix backend).
 *
 * Usage:
 *   node e2e/v26Smoke.mjs [frontendBaseUrl]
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
  // --- Super Admin: Organization > Service Types management ---
  await login(page, 'superadmin@fbms.test');
  check('Super Admin login reaches dashboard', page.url().includes('/dashboard'));

  await page.goto(`${BASE}/master-data/organization`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Service Types' }).click();
  await page.waitForTimeout(400);

  check('Service Types list shows Registrar entries', await waitVisible(page.getByText('Enrollment / Registration')));
  check('Service Types list shows Library entries', await waitVisible(page.getByText('Borrowing / Returning')));
  check(
    '"Clearance" appears twice (department-scoped uniqueness, not global)',
    (await page.getByText('Clearance', { exact: true }).count()) === 2,
  );
  check('Add Service Type button visible for Super Admin', await waitVisible(page.getByRole('button', { name: /add service type/i })));

  await page.getByRole('button', { name: /edit enrollment \/ registration/i }).click();
  const dialog = page.getByRole('dialog');
  check('Edit modal opens', await waitVisible(dialog));
  check(
    'Department select is locked (disabled) when editing',
    await dialog.getByLabel(/^department$/i).isDisabled(),
  );
  await page.getByRole('button', { name: /cancel/i }).click();

  // --- Reports: Service Types tab ---
  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Service Types' }).click();
  await page.waitForTimeout(400);

  check('Service Type breakdown table shows Registrar rows', await waitVisible(page.getByText('Enrollment / Registration')));
  check('Service Type breakdown table shows Library rows', await waitVisible(page.getByText('Borrowing / Returning')));
  check('Volume column header present', await waitVisible(page.getByRole('columnheader', { name: 'Volume' })));
  check('Courtesy column header present', await waitVisible(page.getByRole('columnheader', { name: 'Courtesy' })));

  // --- Feedback: Service Type attribution display ---
  await page.goto(`${BASE}/operations/feedback`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Feedback Sessions', { timeout: 10000 });
  check('Feedback list has a Service Type column', await waitVisible(page.getByRole('columnheader', { name: 'Service Type' })));

  await logout(page);

  // --- Department Head: Service Types tab is read-only, scoped ---
  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/master-data/organization`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Service Types' }).click();
  await page.waitForTimeout(400);

  check('Department Head sees own department service types', await waitVisible(page.getByText('Enrollment / Registration')));
  check(
    'Department Head does not see Library service types (scoped)',
    (await page.getByText('Borrowing / Returning').count()) === 0,
  );
  check(
    'Department Head has no Add Service Type button (no management rights)',
    (await page.getByRole('button', { name: /add service type/i }).count()) === 0,
  );

  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Service Types' }).click();
  await page.waitForTimeout(400);
  check(
    'Department Head still sees the Service Types breakdown tab (not hidden like the Office heatmap)',
    await waitVisible(page.getByText('Enrollment / Registration')),
  );

  await logout(page);

  // --- Regression pass over other core pages (Super Admin) ---
  await login(page, 'superadmin@fbms.test');
  for (const path of [
    '/master-data/personnel',
    '/master-data/tablets',
    '/master-data/surveys',
    '/operations/service-sessions',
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

console.log(failures === 0 ? '\nV2.6 smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
