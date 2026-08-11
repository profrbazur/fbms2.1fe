/**
 * V2.7 manual smoke test — NOT part of `npm test`. Exercises the
 * Respondent Type feature: Reports > Respondent Types breakdown tab
 * (including the Service Type x Respondent Type cross-tab), Feedback
 * list/detail Respondent Type attribution display, and a regression
 * pass over other core pages. Respondent Type has no admin CRUD page
 * (fixed system values — see backend/docs/v2/V2_7_RESPONDENT_TYPE.md),
 * so unlike v26Smoke.mjs there is no Organization tab to exercise here;
 * the mobile-side GET /api/v2/mobile/respondent-types and POST
 * /api/v2/mobile/feedback contract are already covered by
 * backend/tests/mobileV2/respondentTypeAttribution.test.js.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run dev
 *   frontend: npm run dev
 *
 * Requires a seeded development database (npm run seed:development --prefix backend).
 *
 * Usage:
 *   node e2e/v27Smoke.mjs [frontendBaseUrl]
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
  // --- Super Admin: Reports > Respondent Types tab ---
  await login(page, 'superadmin@fbms.test');
  check('Super Admin login reaches dashboard', page.url().includes('/dashboard'));

  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Respondent Types' }).click();
  await page.waitForTimeout(400);

  check('Respondent Type breakdown table shows Student row', await waitVisible(page.getByText('Student')));
  check('Respondent Type breakdown table shows Employee row', await waitVisible(page.getByText('Employee')));
  check('Volume column header present', await waitVisible(page.getByRole('columnheader', { name: 'Volume' })));
  check('Courtesy column header present', await waitVisible(page.getByRole('columnheader', { name: 'Courtesy' })));
  check(
    'Service Type x Respondent Type cross-tab section present',
    await waitVisible(page.getByText('Service Type × Respondent Type')),
  );
  check(
    'Cross-tab table shows a real service type name',
    await waitVisible(page.getByText('Enrollment / Registration')),
  );

  // --- Feedback: Respondent Type attribution display ---
  await page.goto(`${BASE}/operations/feedback`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Feedback Sessions', { timeout: 10000 });
  check('Feedback list has a Respondent Type column', await waitVisible(page.getByRole('columnheader', { name: 'Respondent Type' })));

  // Search by reference code first — FB-2026-000007 is one of the small
  // V2 development dataset's own baseline sessions, which sorts off the
  // default first page once the ~3,000-session canonical dataset is also
  // loaded (same known "newest-first sort under real record volume"
  // consideration already documented for feedbackSmoke.mjs).
  await page.getByPlaceholder('Search feedback ID...').fill('FB-2026-000007');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: /view details for fb-2026-000007/i }).click();
  const dialog = page.getByRole('dialog');
  check('Feedback details drawer opens', await waitVisible(dialog));
  check('Details drawer shows a Respondent Type field', await waitVisible(dialog.getByText('Respondent Type')));
  await page.getByRole('button', { name: /close/i }).click();

  await logout(page);

  // --- Department Head: Respondent Types tab still visible (not hidden like the Office heatmap) ---
  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Respondent Types' }).click();
  await page.waitForTimeout(400);
  check(
    'Department Head still sees the Respondent Types breakdown tab',
    await waitVisible(page.getByText('Student')),
  );

  await logout(page);

  // --- Regression pass over other core pages (Super Admin) ---
  await login(page, 'superadmin@fbms.test');
  for (const path of [
    '/master-data/organization',
    '/master-data/personnel',
    '/master-data/tablets',
    '/master-data/surveys',
    '/operations/service-sessions',
    '/operations/live-monitoring',
    '/administration/settings',
    '/administration/audit-logs',
    '/administration/developer-portal',
  ]) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
    const bodyText = await page.locator('body').innerText();
    // Plain substring exclusion of "404" is too broad for
    // /administration/developer-portal, whose own Common Error
    // Responses reference content legitimately contains the literal
    // text "404" — checked against NotFoundPage.jsx's actual rendered
    // title instead of a bare "404" substring.
    const looksBroken = bodyText.includes('Something went wrong') || bodyText.includes('Page Not Found');
    check(`${path} loads without error page (super_admin)`, !looksBroken);
  }
  await logout(page);

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nV2.7 smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
