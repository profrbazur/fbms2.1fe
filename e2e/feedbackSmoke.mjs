/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Extends e2e/smoke.mjs's pattern to cover the Feedback page (P5.0):
 * Super Admin sees the seeded feedback sessions, search/filter work,
 * the details drawer opens and renders the Question/Answer viewer with
 * survey/tablet/duration information, and a Department Head sees only
 * their own department's sessions, strictly read-only (no edit/delete
 * controls anywhere — feedback is immutable per this phase's design
 * goals).
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/feedbackSmoke.mjs [frontendBaseUrl]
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

  await page.goto(`${BASE}/operations/feedback`, { waitUntil: 'networkidle' });
  check('Feedback page loads', page.url().includes('/operations/feedback'));
  check('"Coming Soon" placeholder is gone', (await page.getByText(/coming soon/i).count()) === 0);
  check('Seeded feedback session visible', await waitVisible(page.getByText('FB-2026-000001')));
  check('Second seeded feedback session visible', await waitVisible(page.getByText('FB-2026-000007')));
  check(
    'Department filter visible for Super Admin',
    await page.getByLabel(/filter by department/i).isVisible(),
  );

  await page.getByLabel(/search by feedback id/i).fill('FB-2026-000007');
  await page.waitForTimeout(500);
  check('Search narrows the table to one match', await waitVisible(page.getByText('FB-2026-000007')));
  check(
    'Search excludes non-matching sessions',
    (await page.getByText('FB-2026-000001').count()) === 0,
  );
  await page.getByLabel(/search by feedback id/i).fill('');
  await page.waitForTimeout(500);

  await page.getByRole('button', { name: /view details for fb-2026-000007/i }).click();
  const dialog = page.getByRole('dialog');
  check('Feedback details drawer opens', await waitVisible(dialog));
  check('Drawer shows the Registrar survey title', await waitVisible(dialog.getByText('Registrar Office Feedback')));
  check(
    'Drawer shows the Question/Answer viewer',
    await waitVisible(dialog.getByText('How satisfied are you with the registration process?')),
  );
  check('Drawer states the record is read-only', await waitVisible(dialog.getByText(/read-only/i)));
  check('Drawer has no Save button', (await dialog.getByRole('button', { name: /^save$/i }).count()) === 0);
  check('Drawer has no Delete button', (await dialog.getByRole('button', { name: /^delete$/i }).count()) === 0);

  await page.keyboard.press('Escape');
  check('Drawer closes on Escape', !(await dialog.isVisible().catch(() => false)));

  check(
    'No row-level edit/delete/flag/resolve actions exist on the table',
    (await page.getByRole('button', { name: /^(edit|delete|flag|resolve)/i }).count()) === 0,
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'));

  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/operations/feedback`, { waitUntil: 'networkidle' });
  check('Department Head sees a Registrar session', await waitVisible(page.getByText('FB-2026-000007')));
  check(
    'Department Head does not see a Library-only session',
    (await page.getByText('FB-2026-000004').count()) === 0,
  );
  check(
    'Department Head does not see the department filter (auto-scoped)',
    (await page.getByLabel(/filter by department/i).count()) === 0,
  );

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nFeedback smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
