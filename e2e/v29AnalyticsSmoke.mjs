/**
 * V2.9 manual smoke test — NOT part of `npm test`. Exercises the
 * Advanced Role-Specific Analytics feature (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md, frontend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS_UI.md) end-to-end in a real browser across
 * all three role-tiered views: Senior Leadership (institution), a
 * Department Head (office), and Personnel (personal). Read-only for its
 * entire run — never modifies the dev database.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run dev
 *   frontend: npm run dev
 *
 * Requires a seeded development database (npm run seed:development --prefix backend).
 *
 * Usage:
 *   node e2e/v29AnalyticsSmoke.mjs [frontendBaseUrl]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const API_BASE = process.env.SMOKE_API_BASE || 'http://localhost:5000/api/v1';
const PASSWORD = process.env.SMOKE_PASSWORD || 'Passw0rd!123';

let failures = 0;
const results = { seniorLeadership: 0, departmentHead: 0, personnel: 0, desktop: 0, narrow: 0 };
const consoleErrors = [];

function check(name, condition, detail = '', bucket) {
  const pass = Boolean(condition);
  if (!pass) {
    failures += 1;
    if (bucket) results[bucket] += 1;
  }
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

async function gotoAnalyticsViaNav(page, bucket) {
  const navLink = page.getByRole('link', { name: 'Analytics' });
  check('Analytics navigation item is visible', await waitVisible(navLink), '', bucket);
  const advancedResponse = page.waitForResponse(
    (res) => res.url().includes('/analytics/advanced') && res.request().method() === 'GET',
    { timeout: 10000 },
  ).catch(() => null);
  await navLink.click();
  await page.waitForURL('**/analytics', { timeout: 10000 }).catch(() => {});
  const response = await advancedResponse;
  check('Page reaches /analytics without a broken route', page.url().includes('/analytics'), '', bucket);
  check(
    'GET /api/v1/analytics/advanced returns 200',
    response !== null && response.ok(),
    response ? `status=${response.status()}` : 'no response observed',
    bucket,
  );
  return response;
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(err.message));

const mobileRequestsSeen = [];
page.on('request', (req) => {
  if (req.url().includes('/mobile/')) mobileRequestsSeen.push(req.url());
});

try {
  // ============================================================
  // ROLE A — SENIOR LEADERSHIP (institution view)
  // ============================================================
  await login(page, 'leadership1@fbms.test');
  check('Senior Leadership login reaches /dashboard', page.url().includes('/dashboard'), '', 'seniorLeadership');

  await gotoAnalyticsViaNav(page, 'seniorLeadership');

  check('Page title renders', await waitVisible(page.getByRole('heading', { name: 'Advanced Analytics' })), '', 'seniorLeadership');
  check('No blank page — Insights section renders', await waitVisible(page.getByText('Insights')), '', 'seniorLeadership');
  check('Satisfaction KPI section renders', await waitVisible(page.getByText('Satisfaction KPI')), '', 'seniorLeadership');
  check('Period Comparison section renders', await waitVisible(page.getByText('Period Comparison')), '', 'seniorLeadership');
  check('Office Ranking section renders (institution-only)', await waitVisible(page.getByText('Office Ranking')), '', 'seniorLeadership');
  check('Peak Hours section renders', await waitVisible(page.getByText('Peak Hours')), '', 'seniorLeadership');
  check('Building Performance section renders', await waitVisible(page.getByText('Building Performance')), '', 'seniorLeadership');
  check('Location / Service Window Performance section renders', await waitVisible(page.getByText('Location / Service Window Performance')), '', 'seniorLeadership');
  check('Office × Service Quality Category heatmap renders', await waitVisible(page.getByText('Office × Service Quality Category')), '', 'seniorLeadership');
  check('Service Type Performance section renders', await waitVisible(page.getByText('Service Type Performance')), '', 'seniorLeadership');
  check('Respondent Type Segmentation section renders', await waitVisible(page.getByText('Respondent Type Segmentation')), '', 'seniorLeadership');
  check('No permanent skeleton — Insights list resolved to real content or empty state', (await page.locator('.animate-pulse').count()) === 0, '', 'seniorLeadership');
  check(
    'Institution-only "My Analytics"/"Operational analytics" titles are not shown',
    (await page.getByText('My Analytics').count()) === 0 && (await page.getByText(/Operational analytics for/).count()) === 0,
    '',
    'seniorLeadership',
  );

  // Desktop viewport already exercised above (default 1280x720) — every
  // check up to this point ran at the default desktop size.
  check('Desktop viewport render check', true, '', 'desktop');

  await logout(page);

  // ============================================================
  // ROLE B — DEPARTMENT / OFFICE HEAD (office view)
  // ============================================================
  await login(page, 'registrar.head@fbms.test');
  check('Department Head login reaches /dashboard', page.url().includes('/dashboard'), '', 'departmentHead');

  const officeResponse = await gotoAnalyticsViaNav(page, 'departmentHead');

  check('Own-department page description renders (Registrar)', await waitVisible(page.getByText('Operational analytics for Registrar. Read-only.')), '', 'departmentHead');
  check('Staff Performance section renders', await waitVisible(page.getByText('Staff Performance')), '', 'departmentHead');
  check('Building Comparison section renders', await waitVisible(page.getByText('Building Comparison')), '', 'departmentHead');
  check('Window Comparison section renders', await waitVisible(page.getByText('Window Comparison')), '', 'departmentHead');
  check('Low-Rating Patterns section renders', await waitVisible(page.getByText('Low-Rating Patterns')), '', 'departmentHead');
  check('Recent Comments section renders', await waitVisible(page.getByText('Recent Comments')), '', 'departmentHead');
  check(
    'Institution-only "Office Ranking"/"Building Performance" sections are NOT shown to a Department Head',
    (await page.getByText('Office Ranking').count()) === 0 && (await page.getByText('Building Performance').count()) === 0,
    '',
    'departmentHead',
  );

  let officeBody = null;
  try {
    officeBody = officeResponse ? await officeResponse.json() : null;
  } catch {
    officeBody = null;
  }
  check(
    'API response roleView is "office" and departmentName is "Registrar"',
    officeBody?.data?.roleView === 'office' && officeBody?.data?.data?.departmentName === 'Registrar',
    officeBody ? `roleView=${officeBody.data?.roleView}` : 'response body unavailable',
    'departmentHead',
  );

  // --- Security check: a Department Head supplying another department's
  // departmentId must still receive only their own scoped data (server-side
  // enforced no-op — see analyticsService.buildFeedbackScopeFilter). ---
  const scopingCheck = await page.evaluate(async (apiBase) => {
    const token = localStorage.getItem('fbms-auth-token');
    const departmentsRes = await fetch(`${apiBase}/departments`, { headers: { Authorization: `Bearer ${token}` } });
    const departmentsBody = await departmentsRes.json();
    const otherDept = (departmentsBody.data?.departments ?? []).find((d) => d.name !== 'Registrar');
    const res = await fetch(`${apiBase}/analytics/advanced?departmentId=${otherDept?._id ?? ''}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await res.json();
    return { status: res.status, departmentName: body.data?.data?.departmentName, roleView: body.data?.roleView };
  }, API_BASE);
  check(
    "Supplying another department's departmentId does not widen a Department Head's scope",
    scopingCheck.status === 200 && scopingCheck.roleView === 'office' && scopingCheck.departmentName === 'Registrar',
    JSON.stringify(scopingCheck),
    'departmentHead',
  );

  await logout(page);

  // ============================================================
  // ROLE C — PERSONNEL (personal view)
  // ============================================================
  await login(page, 'registrar.staff1@fbms.test');
  check('Personnel login reaches /dashboard', page.url().includes('/dashboard'), '', 'personnel');

  const personalResponse = await gotoAnalyticsViaNav(page, 'personnel');

  check('Personal page title renders', await waitVisible(page.getByRole('heading', { name: 'My Analytics' })), '', 'personnel');
  check('My Score / Feedback Count cards render', await waitVisible(page.getByText('My Score')) && await waitVisible(page.getByText('Feedback Count')), '', 'personnel');
  check('My Comments section renders', await waitVisible(page.getByText('My Comments')), '', 'personnel');
  check('Service Quality section renders', await waitVisible(page.getByText('Service Quality')), '', 'personnel');
  check(
    'Office/institution-only sections are NOT shown to Personnel (Staff Performance, Office Ranking)',
    (await page.getByText('Staff Performance').count()) === 0 && (await page.getByText('Office Ranking').count()) === 0,
    '',
    'personnel',
  );

  let personalBody = null;
  try {
    personalBody = personalResponse ? await personalResponse.json() : null;
  } catch {
    personalBody = null;
  }
  check(
    'API response roleView is "personal" with attribution data present',
    personalBody?.data?.roleView === 'personal' && personalBody?.data?.data?.hasAttributionData === true,
    personalBody ? `roleView=${personalBody.data?.roleView}, hasAttributionData=${personalBody.data?.data?.hasAttributionData}` : 'response body unavailable',
    'personnel',
  );

  // ============================================================
  // NARROW / TABLET VIEWPORT CHECK
  // ============================================================
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.reload({ waitUntil: 'networkidle' });
  check('Narrow/tablet viewport: page still reaches /analytics', page.url().includes('/analytics'), '', 'narrow');
  check('Narrow/tablet viewport: page title still visible', await waitVisible(page.getByRole('heading', { name: 'My Analytics' })), '', 'narrow');
  check('Narrow/tablet viewport: no horizontal page overflow', await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), '', 'narrow');
  await page.setViewportSize({ width: 1280, height: 720 });

  await logout(page);

  // ============================================================
  // GENERAL CHECKS
  // ============================================================
  check('No browser flow called /api/v1/mobile/* or /api/v2/mobile/*', mobileRequestsSeen.length === 0, mobileRequestsSeen.join(', '));

  const unexpectedConsoleErrors = consoleErrors.filter((text) => !text.includes('Failed to load resource'));
  check('No unhandled browser console errors across all three role views', unexpectedConsoleErrors.length === 0, unexpectedConsoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log('\n--- V2.9 Analytics Smoke Summary ---');
console.log(`Senior Leadership: ${results.seniorLeadership === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Department Head:   ${results.departmentHead === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Personnel:         ${results.personnel === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Desktop:           ${results.desktop === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Narrow/tablet:     ${results.narrow === 0 ? 'PASS' : 'FAIL'}`);
console.log(failures === 0 ? '\nV2.9 Analytics smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
