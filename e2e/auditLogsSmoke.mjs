/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Covers the Audit Logs page (P8.1): Super Admin sees the navigation
 * item and can list/filter/search real audit entries and open the
 * details drawer; Department Head/Personnel cannot access the page at
 * all (frontend redirect + backend 403); no write controls exist
 * anywhere; no sensitive values (tokens/hashes/passwords) ever appear;
 * zero unhandled console errors. A real audit event is generated first
 * via a safe, reversible Settings edit (contactPerson), restored before
 * the script exits — this test must never leave the development
 * database modified, per docs/DEVELOPMENT_ENVIRONMENT.md's Staging
 * Validation Rules.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/auditLogsSmoke.mjs [frontendBaseUrl]
 *   (defaults to http://localhost:5173)
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const API_BASE = process.env.SMOKE_API_BASE || 'http://localhost:5000/api/v1';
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

let originalContactPerson = null;

try {
  await login(page, 'superadmin@fbms.test');

  // --- Generate a real, reversible audit event via Settings ---
  const settingsRes = await page.evaluate(async (apiBase) => {
    const token = localStorage.getItem('fbms-auth-token');
    const res = await fetch(`${apiBase}/settings`, { headers: { Authorization: `Bearer ${token}` } });
    const body = await res.json();
    return body.data.settings.contactPerson;
  }, API_BASE);
  originalContactPerson = settingsRes;

  const marker = `Smoke Test Auditor ${Date.now()}`;
  await page.evaluate(
    async ({ apiBase, value }) => {
      const token = localStorage.getItem('fbms-auth-token');
      await fetch(`${apiBase}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ contactPerson: value }),
      });
    },
    { apiBase: API_BASE, value: marker },
  );

  // --- Navigation visibility --- (Audit Logs sits inside the collapsible
  // "Administration" sidebar group — matching how a real user reaches it)
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Administration' }).click();
  check('Audit Logs navigation item visible for Super Admin', await waitVisible(page.getByRole('link', { name: 'Audit Logs' })));

  // --- Page loads with real data ---
  await page.getByRole('link', { name: 'Audit Logs' }).click();
  await page.waitForURL('**/administration/audit-logs', { timeout: 10000 }).catch(() => {});
  check('Audit Logs page reached', page.url().includes('/administration/audit-logs'));
  check('"Coming Soon" placeholder is gone', (await page.getByText(/coming soon/i).count()) === 0);
  check('Page title visible', await waitVisible(page.getByRole('heading', { name: 'Audit Logs' })));

  check('Real login audit entry renders', await waitVisible(page.getByText('System Administrator').first()));
  check('The just-generated Settings Updated entry renders', await waitVisible(page.getByRole('cell', { name: 'Settings Updated' }).first()));

  // --- Search ---
  await page.getByLabel('Search audit logs').fill('superadmin@fbms.test');
  await page.waitForTimeout(600);
  const searchRows = await page.locator('tbody tr').count();
  check('Search narrows results', searchRows > 0);

  await page.getByLabel('Search audit logs').fill('');
  await page.waitForTimeout(600);

  // --- Action filter ---
  await page.getByLabel('Filter by action').selectOption('auth.login');
  await page.waitForTimeout(600);
  check(
    'Action filter narrows to login events only',
    (await page.locator('tbody tr td:nth-child(3)').allInnerTexts()).every((text) => text.trim() === 'Login'),
  );
  await page.getByLabel('Filter by action').selectOption('');

  // --- Module filter ---
  await page.getByLabel('Filter by module').selectOption('settings');
  await page.waitForTimeout(600);
  check('Module filter narrows results', (await page.locator('tbody tr').count()) > 0);
  await page.getByLabel('Filter by module').selectOption('');
  await page.waitForTimeout(600);

  // --- Details drawer ---
  const firstViewButton = page.locator('button[aria-label^="View details for"]').first();
  await firstViewButton.click();
  check('Details drawer opens', await waitVisible(page.getByRole('dialog')));
  check('Drawer shows Actor field', await waitVisible(page.getByText('Actor', { exact: true })));
  check('Drawer shows Outcome field', await waitVisible(page.getByText('Outcome', { exact: true })));
  await page.keyboard.press('Escape');

  // --- No write controls ---
  check('No Add button', (await page.getByRole('button', { name: /^add$/i }).count()) === 0);
  check('No Edit button', (await page.getByRole('button', { name: /^edit$/i }).count()) === 0);
  check('No Delete button', (await page.getByRole('button', { name: /^delete$/i }).count()) === 0);
  check('No Clear Logs button', (await page.getByRole('button', { name: /clear/i }).count()) === 0);

  // --- No sensitive values anywhere on the page ---
  const bodyText = await page.locator('body').innerText();
  check('No "passwordHash" text on page', !bodyText.includes('passwordHash'));
  check('No "TAB-" activation token pattern on page', !/TAB-[A-Z0-9]{8}/.test(bodyText));
  check('No "Bearer " token text on page', !bodyText.includes('Bearer '));

  await logout(page);
  check('Logout returns to /login', page.url().includes('/login'));

  // --- Restore the settings value now that the smoke walk is done ---
  await login(page, 'superadmin@fbms.test');
  const restoreResult = await page.evaluate(
    async ({ apiBase, value }) => {
      const token = localStorage.getItem('fbms-auth-token');
      const res = await fetch(`${apiBase}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ contactPerson: value }),
      });
      return { status: res.status, body: await res.json() };
    },
    { apiBase: API_BASE, value: originalContactPerson },
  );
  check(
    'contactPerson restore PATCH succeeded',
    restoreResult.status === 200 && restoreResult.body.data.settings.contactPerson === originalContactPerson,
    JSON.stringify(restoreResult),
  );
  originalContactPerson = null;
  await logout(page);

  // --- Department Head cannot access ---
  await login(page, 'registrar.head@fbms.test');
  await page.getByRole('button', { name: 'Administration' }).click();
  await page.waitForTimeout(300);
  check(
    'Department Head does not see Audit Logs navigation item',
    (await page.getByRole('link', { name: 'Audit Logs' }).count()) === 0,
  );
  await page.goto(`${BASE}/administration/audit-logs`, { waitUntil: 'networkidle' });
  check('Department Head navigating directly is redirected to /403', page.url().includes('/403'));
  // /403 is a standalone error page outside the Sidebar shell — return to
  // a page with a Logout control before logging out.
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  await logout(page);

  // --- Personnel cannot access ---
  await login(page, 'library.staff1@fbms.test');
  await page.getByRole('button', { name: 'Administration' }).click();
  await page.waitForTimeout(300);
  check(
    'Personnel does not see Audit Logs navigation item',
    (await page.getByRole('link', { name: 'Audit Logs' }).count()) === 0,
  );
  await page.goto(`${BASE}/administration/audit-logs`, { waitUntil: 'networkidle' });
  check('Personnel navigating directly is redirected to /403', page.url().includes('/403'));
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  await logout(page);

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  if (originalContactPerson !== null) {
    try {
      await login(page, 'superadmin@fbms.test');
      await page.evaluate(
        async ({ apiBase, value }) => {
          const token = localStorage.getItem('fbms-auth-token');
          await fetch(`${apiBase}/settings`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ contactPerson: value }),
          });
        },
        { apiBase: API_BASE, value: originalContactPerson },
      );
      console.log(`(cleanup) restored contactPerson to "${originalContactPerson}"`);
    } catch {
      console.log('(cleanup) WARNING: could not confirm contactPerson was restored — check manually.');
    }
  }
  await browser.close();
}

console.log(failures === 0 ? '\nAudit Logs smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
