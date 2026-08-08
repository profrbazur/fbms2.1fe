/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Extends e2e/smoke.mjs's pattern to cover the Tablets page (P3.2):
 * Super Admin sees the seeded tablets and the Register Tablet control,
 * the Register form has no activation-token input (server-generated
 * only), a full create -> edit -> regenerate-token -> deactivate cycle
 * works end to end, and a Department Head sees only their own
 * department's tablets, read-only. The test tablet is deactivated (not
 * deleted — this module has no DELETE endpoint by design) at the end so
 * the development database is left in a known, non-cluttering state.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/tabletsSmoke.mjs [frontendBaseUrl]
 *   (defaults to http://localhost:5173)
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const PASSWORD = process.env.SMOKE_PASSWORD || 'Passw0rd!123';
const TEST_DEVICE_CODE = `SMOKE-TAB-${Date.now().toString().slice(-6)}`;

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

  await page.goto(`${BASE}/master-data/tablets`, { waitUntil: 'networkidle' });
  check('Tablets page loads', page.url().includes('/master-data/tablets'));
  check('"Coming Soon" placeholder is gone', (await page.getByText(/coming soon/i).count()) === 0);
  check('Seeded Registrar tablet visible', await waitVisible(page.getByText('REG-TAB-01')));
  check('Seeded Library tablet visible', await waitVisible(page.getByText('LIB-TAB-01')));
  check('Activation Token column header present', await waitVisible(page.getByText('Activation Token')));
  check('Status column header present', await waitVisible(page.getByText('Status', { exact: true })));
  check('Last Seen column header present', await waitVisible(page.getByText('Last Seen')));
  check(
    'Register Tablet control visible for Super Admin',
    await page.getByRole('button', { name: /register tablet/i }).isVisible(),
  );

  await page.getByRole('button', { name: /register tablet/i }).click();
  check('Register Tablet form opens', await waitVisible(page.getByLabel(/device name/i)));
  check(
    'Form has no activation-token input (server-generated only)',
    (await page.locator('#tablet-form').getByLabel(/activation token/i).count()) === 0,
  );

  await page.getByLabel(/device name/i).fill('Smoke Test Kiosk');
  await page.getByLabel(/device code/i).fill(TEST_DEVICE_CODE);
  await page.getByLabel(/^department$/i).selectOption({ label: 'Registrar' });
  await page.getByLabel(/assigned location/i).waitFor({ state: 'attached' });
  await page.waitForTimeout(300); // allow the department-scoped location list to load
  await page.getByLabel(/assigned location/i).selectOption({ index: 1 });
  await page.getByRole('button', { name: /save tablet/i }).click();

  check('New tablet appears in the table after creation', await waitVisible(page.getByText(TEST_DEVICE_CODE)));

  const row = page.locator('tr', { has: page.getByText(TEST_DEVICE_CODE) });
  await row.getByRole('button', { name: /^edit/i }).click();
  check('Edit form opens with existing data', await waitVisible(page.getByLabel(/device name/i)));
  check('Device code is locked during edit', await page.getByLabel(/device code/i).isDisabled());

  await page.getByLabel(/device name/i).fill('Smoke Test Kiosk (Renamed)');
  await page.getByRole('button', { name: /save tablet/i }).click();
  check(
    'Renamed tablet reflects the update',
    await waitVisible(page.getByText('Smoke Test Kiosk (Renamed)')),
  );

  const originalTokenCell = row.locator('td', { hasText: 'TAB-' }).first();
  const originalToken = (await originalTokenCell.textContent())?.trim();

  await row.getByRole('button', { name: /regenerate activation token/i }).click();
  check('Regenerate-token confirmation dialog opens', await waitVisible(page.getByText(/regenerate activation token\?/i)));

  await page.getByRole('button', { name: /^regenerate$/i }).click();
  check('New activation token is displayed', await waitVisible(page.getByText(/new activation token/i)));
  const newTokenVisible = await page.locator('span.font-mono.font-bold').first().textContent();
  check('New token differs from the original', Boolean(newTokenVisible) && newTokenVisible !== originalToken);

  await page.getByRole('button', { name: /^done$/i }).click();

  // Cleanup: deactivate the smoke-test tablet (no DELETE endpoint exists
  // by design — deactivation is the only lifecycle transition) so the
  // development database is left in a known, non-cluttering state.
  await row.getByRole('button', { name: /^deactivate/i }).click();
  await page.getByRole('button', { name: /^deactivate$/i }).click();
  check('Smoke-test tablet deactivated for cleanup', await waitVisible(row.getByText('Inactive')));

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'));

  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/master-data/tablets`, { waitUntil: 'networkidle' });
  check('Department Head sees only Registrar tablets', await waitVisible(page.getByText('REG-TAB-01')));
  check(
    'Department Head does not see Library tablets',
    (await page.getByText('LIB-TAB-01').count()) === 0,
  );
  check(
    'Department Head does not see Register Tablet',
    (await page.getByRole('button', { name: /register tablet/i }).count()) === 0,
  );
  check(
    'Department Head does not see administrative row actions',
    (await page.getByRole('button', { name: /^edit /i }).count()) === 0,
  );

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nTablets smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
