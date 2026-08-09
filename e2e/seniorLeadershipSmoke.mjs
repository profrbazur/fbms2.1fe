/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Covers the V2.2 Senior Leadership role end-to-end in a real browser:
 * the seeded `leadership1@fbms.test` account reaches its own dedicated
 * Senior Leadership Dashboard (not the operational Dashboard other
 * roles see); Settings and Audit Logs are neither visible in the
 * Sidebar nor reachable by direct URL (redirected to /403); every
 * master-data page (Organization/Personnel/Tablets/Surveys) is
 * reachable and shows data but with no create/edit/delete/publish
 * controls; a direct forbidden write against the API is rejected with
 * 403; and no unhandled browser console errors occur. Read-only for
 * its entire run — never modifies the dev database.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/seniorLeadershipSmoke.mjs [frontendBaseUrl]
 *   (defaults to http://localhost:5173)
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const API_BASE = process.env.SMOKE_API_BASE || 'http://localhost:5000/api/v1';
const EMAIL = process.env.SMOKE_EMAIL || 'leadership1@fbms.test';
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

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(err.message));

try {
  await login(page, EMAIL);
  check('Valid seeded Senior Leadership login reaches /dashboard', page.url().includes('/dashboard'));

  // --- Distinct dashboard ---
  check(
    'Senior Leadership Dashboard heading renders (not the operational Dashboard)',
    await waitVisible(page.getByRole('heading', { name: 'Senior Leadership Dashboard' })),
  );
  check('Read-only description renders', await waitVisible(page.getByText('Institution-wide executive overview. Read-only.')));
  check('Rating Distribution section renders', await waitVisible(page.getByText('Rating Distribution')));
  check('Department / Office Ranking section renders', await waitVisible(page.getByText('Department / Office Ranking')));
  check('Live Monitoring Summary section renders', await waitVisible(page.getByText('Live Monitoring Summary')));
  check('Feedback volume is never labeled "Response Rate"', (await page.getByText(/response rate/i).count()) === 0);

  // --- Sidebar visibility ---
  await page.getByRole('button', { name: 'Administration' }).click();
  await page.waitForTimeout(300);
  check(
    'Senior Leadership does not see the Settings navigation item',
    (await page.getByRole('link', { name: 'Settings' }).count()) === 0,
  );
  check(
    'Senior Leadership does not see the Audit Logs navigation item',
    (await page.getByRole('link', { name: 'Audit Logs' }).count()) === 0,
  );
  check(
    'Senior Leadership still sees Developer Portal (read-only reference docs)',
    await waitVisible(page.getByRole('link', { name: 'Developer Portal' })),
  );

  // --- Direct-URL exclusions (backend-enforced, frontend redirect only a UX nicety) ---
  await page.goto(`${BASE}/administration/settings`, { waitUntil: 'networkidle' });
  check('Direct navigation to Settings redirects to /403', page.url().includes('/403'));

  await page.goto(`${BASE}/administration/audit-logs`, { waitUntil: 'networkidle' });
  check('Direct navigation to Audit Logs redirects to /403', page.url().includes('/403'));

  // --- Read-only master data pages: reachable, no write controls ---
  await page.goto(`${BASE}/master-data/organization`, { waitUntil: 'networkidle' });
  check('Organization page reached', page.url().includes('/master-data/organization'));
  check('No Add Department button', (await page.getByRole('button', { name: /add department/i }).count()) === 0);

  await page.goto(`${BASE}/master-data/personnel`, { waitUntil: 'networkidle' });
  check('Personnel page reached and shows data across both departments', await waitVisible(page.getByText('Registrar').first()));
  check('No Add Personnel button', (await page.getByRole('button', { name: /add personnel/i }).count()) === 0);

  await page.goto(`${BASE}/master-data/tablets`, { waitUntil: 'networkidle' });
  check('Tablets page reached', page.url().includes('/master-data/tablets'));
  check('No Register Tablet button', (await page.getByRole('button', { name: /register tablet/i }).count()) === 0);

  await page.goto(`${BASE}/master-data/surveys`, { waitUntil: 'networkidle' });
  check('Surveys page reached, including another department\'s draft survey', await waitVisible(page.getByText('Library Services Feedback')));
  check('No Create Survey button', (await page.getByRole('button', { name: /create survey/i }).count()) === 0);
  check('No Publish action anywhere', (await page.getByRole('button', { name: /^publish$/i }).count()) === 0);

  // --- Final QA correction: the existing Super-Admin-only department
  // filter on Reports/Feedback/Live Monitoring is now also available to
  // Senior Leadership (read-only exploration, never mutation). ---
  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  check('Reports page reached', page.url().includes('/reports'));
  check('Department filter visible on Reports', await waitVisible(page.getByLabel(/^department$/i)));
  await page.getByRole('tab', { name: 'Breakdown' }).click();
  check('Feedback by Department table visible on Reports (global-role comparison view)', await waitVisible(page.getByText('Feedback by Department')));
  const reportsFilteredResponse = page.waitForResponse(
    (res) => res.url().includes('/reports/feedback-summary') && res.url().includes('departmentId='),
  );
  await page.getByLabel(/^department$/i).selectOption({ label: 'Registrar' });
  await reportsFilteredResponse;
  await page.waitForTimeout(300);
  // Scoped to the first <tbody> in DOM order specifically — the Breakdown
  // tab renders Feedback by Department/Survey/Location as three separate
  // tables, and Feedback by Department is rendered first (ReportsPage.jsx).
  const reportsDeptRows = await page.locator('tbody').nth(0).locator('tr').count();
  check('Selecting Registrar on Reports narrows Feedback by Department to exactly one row', reportsDeptRows === 1, `rows=${reportsDeptRows}`);
  check('No mutation controls appeared after filtering Reports', (await page.getByRole('button', { name: /^(add|create|edit|delete|save)/i }).count()) === 0);

  await page.goto(`${BASE}/operations/feedback`, { waitUntil: 'networkidle' });
  check('Feedback page reached', page.url().includes('/operations/feedback'));
  check('Department filter visible on Feedback', await waitVisible(page.getByLabel(/filter by department/i)));
  await page.getByLabel(/filter by department/i).selectOption({ label: 'Library' });
  await page.waitForTimeout(600);
  const feedbackDeptCells = await page.locator('tbody tr td:nth-child(4)').allInnerTexts();
  check(
    'Selecting Library on Feedback narrows every visible row to Library',
    feedbackDeptCells.length > 0 && feedbackDeptCells.every((text) => text.trim() === 'Library'),
  );

  await page.goto(`${BASE}/operations/live-monitoring`, { waitUntil: 'networkidle' });
  check('Live Monitoring page reached', page.url().includes('/operations/live-monitoring'));
  check('Department filter visible on Live Monitoring', await waitVisible(page.getByLabel(/filter by department/i)));
  await page.getByLabel(/filter by department/i).selectOption({ label: 'Registrar' });
  await page.waitForTimeout(600);
  const liveMonitoringDeptCells = await page.locator('tbody tr td:nth-child(3)').allInnerTexts();
  check(
    'Selecting Registrar on Live Monitoring narrows every visible row to Registrar',
    liveMonitoringDeptCells.length > 0 && liveMonitoringDeptCells.every((text) => text.trim() === 'Registrar'),
  );
  check('No edit/deactivate/regenerate-token controls appear once filtered', (await page.getByRole('button', { name: /edit|deactivate|regenerate/i }).count()) === 0);

  // --- Backend enforcement: a direct forbidden write is rejected ---
  const forbiddenWrite = await page.evaluate(async (apiBase) => {
    const token = localStorage.getItem('fbms-auth-token');
    const res = await fetch(`${apiBase}/departments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: 'Should Not Be Created', code: 'SNC' }),
    });
    return res.status;
  }, API_BASE);
  check('Direct API write (POST /departments) is rejected with 403, not silently accepted', forbiddenWrite === 403, `status=${forbiddenWrite}`);

  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'));

  // Chrome itself logs any non-2xx fetch response as a console "Failed to
  // load resource" entry, independent of app code — the deliberate
  // forbidden-write check above intentionally triggers exactly one of
  // these (a 403), so it's excluded here rather than treated as a real
  // unhandled error.
  const unexpectedConsoleErrors = consoleErrors.filter(
    (text) => !text.includes('Failed to load resource') || !text.includes('403'),
  );
  check('No unhandled browser console errors', unexpectedConsoleErrors.length === 0, unexpectedConsoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nSenior Leadership smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
