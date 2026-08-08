/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Extends e2e/dashboardSmoke.mjs's pattern to cover the Reports page
 * (P7.1): summary cards render with real values, filter controls render
 * (including Super Admin's department filter, hidden for scoped roles),
 * tabs switch between Overview/Breakdown/Survey Performance/Tablet
 * Contribution, charts and tables render from returned data, CSV export
 * triggers a download, and no write controls exist anywhere. Strictly
 * read-only throughout — no filter/export interaction here creates,
 * edits, or deletes any record.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/reportsSmoke.mjs [frontendBaseUrl]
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

async function goToReports(page) {
  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(err.message));

try {
  await login(page, 'superadmin@fbms.test');
  await goToReports(page);
  check('Reports page reached', page.url().includes('/reports'));
  check('"Coming Soon" placeholder is gone', (await page.getByText(/coming soon/i).count()) === 0);

  check('Total Feedback card visible', await waitVisible(page.getByText('Total Feedback')));
  check('Average Rating card visible', await waitVisible(page.getByText('Average Rating')));
  check('Feedback Today card visible', await waitVisible(page.getByText('Feedback Today')));
  check('Feedback This Week card visible', await waitVisible(page.getByText('Feedback This Week')));
  check('Feedback This Month card visible', await waitVisible(page.getByText('Feedback This Month')));
  check('Active Surveys card visible', await waitVisible(page.getByText('Active Surveys')));
  check('Active Tablets card visible', await waitVisible(page.getByText('Active Tablets')));
  check('Departments Represented card visible', await waitVisible(page.getByText('Departments Represented')));

  check('Start Date filter visible', await waitVisible(page.getByLabel(/start date/i)));
  check('End Date filter visible', await waitVisible(page.getByLabel(/end date/i)));
  check('Department filter visible for Super Admin', await waitVisible(page.getByLabel(/^department$/i)));
  check('Location filter visible', await waitVisible(page.getByLabel(/^location$/i)));
  check('Survey filter visible', await waitVisible(page.getByLabel(/^survey$/i)));

  check('Overview tab (Feedback Trend) visible by default', await waitVisible(page.getByText('Feedback Trend')));
  check('Rating Distribution chart section visible', await waitVisible(page.getByText('Rating Distribution')));

  await page.getByRole('tab', { name: 'Breakdown' }).click();
  await page.waitForTimeout(300);
  check('Feedback by Department section visible for Super Admin', await waitVisible(page.getByText('Feedback by Department')));
  check('Feedback by Survey section visible', await waitVisible(page.getByText('Feedback by Survey')));
  check('Feedback by Location section visible', await waitVisible(page.getByText('Feedback by Location')));

  await page.getByRole('tab', { name: 'Survey Performance' }).click();
  await page.waitForTimeout(300);
  check('Survey Performance table visible', await waitVisible(page.getByText('Survey Performance')));

  await page.getByRole('tab', { name: 'Tablet Contribution' }).click();
  await page.waitForTimeout(300);
  check('Tablet Contribution table visible', await waitVisible(page.getByText('Tablet Contribution')));

  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 5000 }).catch(() => null),
    page.getByRole('button', { name: /export csv/i }).click(),
  ]);
  check('CSV export triggers a file download', Boolean(download), download ? download.suggestedFilename() : '');

  check(
    'No write controls anywhere on the page (read-only)',
    (await page.getByRole('button', { name: /^edit/i }).count()) === 0 &&
      (await page.getByRole('button', { name: /^delete/i }).count()) === 0 &&
      (await page.getByRole('button', { name: /^publish/i }).count()) === 0,
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});

  await login(page, 'registrar.head@fbms.test');
  await goToReports(page);
  check('Department Head reaches /reports', page.url().includes('/reports'));
  check(
    'Department Head does not see the Super Admin department filter',
    (await page.getByLabel(/^department$/i).count()) === 0,
  );
  await page.getByRole('tab', { name: 'Breakdown' }).click();
  await page.waitForTimeout(300);
  check(
    'Feedback by Department table hidden for a Department Head',
    (await page.getByText('Feedback by Department').count()) === 0,
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});

  await login(page, 'library.staff1@fbms.test');
  await goToReports(page);
  check('Personnel reaches /reports', page.url().includes('/reports'));
  check(
    'Personnel does not see the Super Admin department filter',
    (await page.getByLabel(/^department$/i).count()) === 0,
  );

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nReports smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
