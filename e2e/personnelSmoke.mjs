/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Extends e2e/smoke.mjs's pattern to cover the Personnel page (P3.1):
 * Super Admin sees seeded Registrar/Library personnel and the Add
 * control, the Add form has no password/role fields, and a Department
 * Head sees only their own department's personnel, read-only. Cancels
 * out of the create form without persisting anything, so the
 * development database is left exactly as seeded.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/personnelSmoke.mjs [frontendBaseUrl]
 *   (defaults to http://localhost:5173)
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

async function waitVisible(locator, timeout = 5000) {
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

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(err.message));

try {
  await login(page, 'superadmin@fbms.test');
  check('Super Admin login reaches /dashboard', page.url().includes('/dashboard'));

  await page.goto(`${BASE}/master-data/personnel`, { waitUntil: 'networkidle' });
  check('Personnel page loads', page.url().includes('/master-data/personnel'));
  check('Seeded Registrar personnel visible', await waitVisible(page.getByText('Miguel Santos')));
  check('Seeded Library personnel visible', await waitVisible(page.getByText('Patricia Ramos')));
  check(
    'Add Personnel control visible for Super Admin',
    await page.getByRole('button', { name: /add personnel/i }).isVisible(),
  );

  await page.getByRole('button', { name: /add personnel/i }).click();
  check('Add Personnel form opens', await waitVisible(page.getByLabel(/employee number/i)));
  check(
    'Form has no password field',
    (await page.locator('input[type="password"]').count()) === 0,
  );
  check(
    'Form has no role/permission editor',
    (await page.getByLabel(/institutional role/i).count()) === 0 &&
      (await page.getByLabel(/^role$/i).count()) === 0,
  );

  await page.getByRole('button', { name: /^cancel$/i }).click();
  check('Cancel closes the form without persisting data', await waitVisible(page.getByText('Miguel Santos')));

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'));

  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/master-data/personnel`, { waitUntil: 'networkidle' });
  check('Department Head sees only Registrar personnel', await waitVisible(page.getByText('Miguel Santos')));
  check(
    'Department Head does not see Library personnel',
    (await page.getByText('Patricia Ramos').count()) === 0,
  );
  check(
    'Department Head does not see Add Personnel',
    (await page.getByRole('button', { name: /add personnel/i }).count()) === 0,
  );
  check(
    'Department Head does not see administrative row actions',
    (await page.getByRole('button', { name: /^edit /i }).count()) === 0,
  );

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nPersonnel smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
