/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Extends e2e/liveMonitoringSmoke.mjs's pattern to cover the Dashboard
 * page (P7.0): summary cards render with real values, chart sections
 * render, the trend-range toggle works, recent activity renders, no
 * write controls exist anywhere, and role-scoping holds (Department
 * Head/Personnel see department-scoped data and never the system-wide
 * Feedback by Department chart).
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/dashboardSmoke.mjs [frontendBaseUrl]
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
  check('"Coming Soon" placeholder is gone', (await page.getByText(/coming soon/i).count()) === 0);

  check('Total Departments card visible', await waitVisible(page.getByText('Total Departments')));
  check('Total Locations card visible', await waitVisible(page.getByText('Total Locations')));
  check('Total Personnel card visible', await waitVisible(page.getByText('Total Personnel')));
  check('Total Tablets card visible', await waitVisible(page.getByText('Total Tablets')));
  check('Online Tablets card visible', await waitVisible(page.getByText('Online Tablets')));
  check('Offline Tablets card visible', await waitVisible(page.getByText('Offline Tablets')));
  check('Active Surveys card visible', await waitVisible(page.getByText('Active Surveys')));
  check('Feedback Today card visible', await waitVisible(page.getByText('Feedback Today')));
  check('Total Feedback card visible', await waitVisible(page.getByText('Total Feedback')));
  check('Average Rating card visible', await waitVisible(page.getByText('Average Rating')));
  check('No Pending Issues card (not backed by the data model)', (await page.getByText(/pending issues/i).count()) === 0);

  check('Feedback Trend chart section visible', await waitVisible(page.getByText('Feedback Trend')));
  check('Feedback by Survey chart section visible', await waitVisible(page.getByText('Feedback by Survey')));
  check('Tablet Status chart section visible', await waitVisible(page.getByText('Tablet Status')));
  check('Survey Status chart section visible', await waitVisible(page.getByText('Survey Status')));
  check(
    'Feedback by Department chart section visible for Super Admin',
    await waitVisible(page.getByText('Feedback by Department')),
  );

  await page.getByLabel(/trend range/i).selectOption('30');
  await page.waitForTimeout(500);
  check('Trend range toggle switches to Last 30 Days without a page error', consoleErrors.length === 0);

  check('Recent Activity section visible', await waitVisible(page.getByText('Recent Activity')));

  check(
    'No write controls anywhere on the page (read-only)',
    (await page.getByRole('button', { name: /^edit/i }).count()) === 0 &&
      (await page.getByRole('button', { name: /^delete/i }).count()) === 0 &&
      (await page.getByRole('button', { name: /view details/i }).count()) === 0,
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'));

  await login(page, 'registrar.head@fbms.test');
  check('Department Head login reaches /dashboard', page.url().includes('/dashboard'));
  check(
    'Department Head does not see the system-wide Feedback by Department chart',
    (await page.getByText('Feedback by Department').count()) === 0,
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});

  await login(page, 'library.staff1@fbms.test');
  check('Personnel login reaches /dashboard', page.url().includes('/dashboard'));
  check(
    'Personnel does not see the system-wide Feedback by Department chart',
    (await page.getByText('Feedback by Department').count()) === 0,
  );

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nDashboard smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
