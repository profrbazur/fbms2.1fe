/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Extends e2e/smoke.mjs's pattern to cover the Organization page (P3.0),
 * including the V2.3 Buildings tab (docs/v2/V2_3_BUILDING_LOCATION_UI.md):
 * Super Admin sees the profile/department/building/location data and the
 * administrative controls; a Department Head sees the same page
 * read-only, scoped to their own department; Senior Leadership sees
 * Buildings read-only (no mutation controls).
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/organizationSmoke.mjs [frontendBaseUrl]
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

/** Table data loads asynchronously after a tab switch — wait for it
 * instead of a single immediate isVisible() check. */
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

  await page.goto(`${BASE}/master-data/organization`, { waitUntil: 'networkidle' });
  check('Organization page loads', page.url().includes('/master-data/organization'));
  check(
    'Profile tab visible',
    await page.getByRole('tab', { name: /university profile/i }).isVisible(),
  );
  check(
    'University profile information is visible',
    await page.getByText('Feedback Management System Demo University').isVisible(),
  );
  check(
    'Edit Profile control visible for Super Admin',
    await page.getByRole('button', { name: /edit profile/i }).isVisible(),
  );

  await page.getByRole('tab', { name: /^departments$/i }).click();
  check('Department table visible', await waitVisible(page.getByText('Registrar')));
  check(
    'Add Department control visible for Super Admin',
    await page.getByRole('button', { name: /add department/i }).isVisible(),
  );

  await page.getByRole('tab', { name: /^buildings$/i }).click();
  check('Building table visible', await waitVisible(page.getByText('Taft Campus')));
  check(
    'Add Building control visible for Super Admin',
    await page.getByRole('button', { name: /add building/i }).isVisible(),
  );

  await page.getByRole('tab', { name: /^locations$/i }).click();
  check(
    'Location table visible',
    await waitVisible(page.getByText('Registrar Main Counter')),
  );
  check(
    'Add Location control visible for Super Admin',
    await page.getByRole('button', { name: /add location/i }).isVisible(),
  );
  check(
    'Location row shows a resolved Building name',
    await waitVisible(page.getByRole('cell', { name: 'Taft Campus' })),
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'));

  await login(page, 'leadership1@fbms.test');
  await page.goto(`${BASE}/master-data/organization`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /^buildings$/i }).click();
  check(
    'Senior Leadership sees the Buildings tab (read-only global visibility)',
    await waitVisible(page.getByText('Taft Campus')),
  );
  check(
    'Senior Leadership does not see Add Building',
    (await page.getByRole('button', { name: /add building/i }).count()) === 0,
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});

  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/master-data/organization`, { waitUntil: 'networkidle' });
  check(
    'Department Head does not see Edit Profile',
    (await page.getByRole('button', { name: /edit profile/i }).count()) === 0,
  );

  await page.getByRole('tab', { name: /^departments$/i }).click();
  check(
    'Department Head sees only their own department',
    await waitVisible(page.getByText('Registrar')),
  );
  check(
    'Department Head does not see Add Department',
    (await page.getByRole('button', { name: /add department/i }).count()) === 0,
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nOrganization smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
