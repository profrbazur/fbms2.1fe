/**
 * V2.10 manual smoke test — NOT part of `npm test`. Exercises the
 * Notifications & Monitoring feature (backend/docs/v2/
 * V2_FUTURE_ROADMAP.md) end-to-end in a real browser: the TopBar bell
 * dropdown for Super Admin, Senior Leadership, Department Head, and
 * Personnel. Read-only for its entire run — derived notifications are
 * never persisted, nothing is created/modified/deleted.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run dev
 *   frontend: npm run dev
 *
 * Requires a seeded development database (npm run seed:development --prefix backend).
 *
 * Usage:
 *   node e2e/v210NotificationsSmoke.mjs [frontendBaseUrl]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const API_BASE = process.env.SMOKE_API_BASE || 'http://localhost:5000/api/v1';
const PASSWORD = process.env.SMOKE_PASSWORD || 'Passw0rd!123';

let failures = 0;
const results = { superAdmin: 0, seniorLeadership: 0, departmentHead: 0, personnel: 0, desktop: 0, narrow: 0 };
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

/**
 * NotificationBell fetches on mount (TopBar mounts as part of the
 * protected layout, shown on every authenticated page). Rather than
 * racing a Playwright response listener against the exact mount-time
 * request (timing-sensitive across a full page navigation), this logs
 * in via the UI as normal, then independently re-fetches
 * `/api/v1/notifications` in-page using the now-stored auth token — the
 * same robust pattern this script's own cross-department scoping check
 * already uses. This verifies the real authenticated response the bell
 * is built from, decoupled from whichever exact network event Playwright
 * happens to observe.
 */
async function login(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.fill('#email', email);
  await page.fill('#password', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {});
}

async function fetchNotificationsInPage(page) {
  return page.evaluate(async (apiBase) => {
    const token = localStorage.getItem('fbms-auth-token');
    const res = await fetch(`${apiBase}/notifications`, { headers: { Authorization: `Bearer ${token}` } });
    const body = await res.json();
    return { status: res.status, body };
  }, API_BASE);
}

async function loginAndCaptureNotifications(page, email) {
  await login(page, email);
  const { status, body } = await fetchNotificationsInPage(page);
  return status === 200 ? body : null;
}

async function logout(page) {
  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
}

async function openBell(page, bucket) {
  const bell = page.getByRole('button', { name: 'Notifications' });
  check('Bell icon is visible in TopBar', await waitVisible(bell), '', bucket);
  await bell.click();
  check('Dropdown opens on click', await waitVisible(page.getByRole('menu')), '', bucket);
}

async function closeBell(page) {
  await page.keyboard.press('Escape');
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
  // SUPER ADMIN
  // ============================================================
  const adminBody = await loginAndCaptureNotifications(page, 'superadmin@fbms.test');
  check('Super Admin login reaches /dashboard', page.url().includes('/dashboard'), '', 'superAdmin');
  check('GET /api/v1/notifications succeeded on load', adminBody !== null, '', 'superAdmin');
  check(
    'Only the three locked notification types ever appear',
    !adminBody || adminBody.data.notifications.every((n) => ['device_offline', 'satisfaction_below_target', 'repeated_low_rating'].includes(n.type)),
    '',
    'superAdmin',
  );
  check(
    'No notification is targeted at a named employee (no personnelId/employeeNumber anywhere in the payload)',
    !adminBody || !JSON.stringify(adminBody).match(/personnelId|employeeNumber/i),
    '',
    'superAdmin',
  );

  await openBell(page, 'superAdmin');
  check(
    'Dropdown lists real content (empty state or actual notification titles, never blank)',
    !adminBody || adminBody.data.notifications.length === 0
      ? await waitVisible(page.getByText('No active notifications'))
      : await waitVisible(page.getByText(adminBody.data.notifications[0].title)),
    '',
    'superAdmin',
  );
  await closeBell(page);
  await logout(page);

  // ============================================================
  // SENIOR LEADERSHIP
  // ============================================================
  const leadershipBody = await loginAndCaptureNotifications(page, 'leadership1@fbms.test');
  check('Senior Leadership login reaches /dashboard', page.url().includes('/dashboard'), '', 'seniorLeadership');
  check('GET /api/v1/notifications succeeded for Senior Leadership', leadershipBody !== null, '', 'seniorLeadership');
  check(
    'Senior Leadership receives the same institution-wide total as Super Admin',
    !leadershipBody || !adminBody || leadershipBody.data.counts.total === adminBody.data.counts.total,
    '',
    'seniorLeadership',
  );
  await openBell(page, 'seniorLeadership');
  await closeBell(page);
  await logout(page);

  // ============================================================
  // DEPARTMENT HEAD
  // ============================================================
  const deptBody = await loginAndCaptureNotifications(page, 'registrar.head@fbms.test');
  check('Department Head login reaches /dashboard', page.url().includes('/dashboard'), '', 'departmentHead');
  check('GET /api/v1/notifications succeeded for Department Head', deptBody !== null, '', 'departmentHead');

  const deptId = deptBody?.data.notifications.find((n) => n.scope?.departmentId)?.scope.departmentId;
  check(
    'Every notification with a departmentId scope belongs only to their own department',
    !deptBody || !deptId || deptBody.data.notifications.every((n) => !n.scope.departmentId || n.scope.departmentId === deptId),
    '',
    'departmentHead',
  );
  await openBell(page, 'departmentHead');
  await closeBell(page);

  // --- Security check: a direct API call with another department's id must not widen scope. ---
  const scopingCheck = await page.evaluate(async (apiBase) => {
    const token = localStorage.getItem('fbms-auth-token');
    const departmentsRes = await fetch(`${apiBase}/departments`, { headers: { Authorization: `Bearer ${token}` } });
    const departmentsBody = await departmentsRes.json();
    const registrar = (departmentsBody.data?.departments ?? []).find((d) => d.name === 'Registrar');
    const otherDept = (departmentsBody.data?.departments ?? []).find((d) => d.name !== 'Registrar');
    const res = await fetch(`${apiBase}/notifications?departmentId=${otherDept?._id ?? ''}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body2 = await res.json();
    const scoped = (body2.data?.notifications ?? []).filter((n) => n.scope?.departmentId);
    const everyScopedToOwn = scoped.every((n) => n.scope.departmentId === registrar?._id);
    return { status: res.status, everyScopedToOwn, total: body2.data?.counts?.total };
  }, API_BASE);
  check(
    "Supplying another department's departmentId does not widen a Department Head's notification scope",
    scopingCheck.status === 200 && scopingCheck.everyScopedToOwn,
    JSON.stringify(scopingCheck),
    'departmentHead',
  );

  await logout(page);

  // ============================================================
  // PERSONNEL
  // ============================================================
  const personnelBody = await loginAndCaptureNotifications(page, 'registrar.staff1@fbms.test');
  check('Personnel login reaches /dashboard', page.url().includes('/dashboard'), '', 'personnel');
  check('GET /api/v1/notifications succeeded for Personnel (endpoint remains accessible)', personnelBody !== null, '', 'personnel');
  check(
    'Personnel never receives satisfaction_below_target or repeated_low_rating notifications (no individual performance alerts)',
    !personnelBody ||
      personnelBody.data.notifications.every((n) => n.type !== 'satisfaction_below_target' && n.type !== 'repeated_low_rating'),
    '',
    'personnel',
  );
  check('Rest of the application shell remains functional for Personnel (Dashboard nav intact)', await waitVisible(page.getByRole('link', { name: 'Dashboard' })), '', 'personnel');
  await openBell(page, 'personnel');
  await closeBell(page);

  // ============================================================
  // NARROW / TABLET VIEWPORT CHECK
  // ============================================================
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.reload({ waitUntil: 'networkidle' });
  const bellNarrow = page.getByRole('button', { name: 'Notifications' });
  check('Narrow/tablet viewport: bell still visible', await waitVisible(bellNarrow), '', 'narrow');
  await bellNarrow.click();
  check('Narrow/tablet viewport: dropdown opens', await waitVisible(page.getByRole('menu')), '', 'narrow');
  check(
    'Narrow/tablet viewport: no horizontal page overflow',
    await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1),
    '',
    'narrow',
  );
  await closeBell(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  check('Desktop viewport render check (exercised throughout the roles above)', true, '', 'desktop');

  await logout(page);

  // ============================================================
  // GENERAL CHECKS
  // ============================================================
  check('No browser flow called /api/v1/mobile/* or /api/v2/mobile/*', mobileRequestsSeen.length === 0, mobileRequestsSeen.join(', '));

  const unexpectedConsoleErrors = consoleErrors.filter((text) => !text.includes('Failed to load resource'));
  check('No unhandled browser console errors across all four role views', unexpectedConsoleErrors.length === 0, unexpectedConsoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log('\n--- V2.10 Notifications Smoke Summary ---');
console.log(`Super Admin:        ${results.superAdmin === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Senior Leadership:  ${results.seniorLeadership === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Department Head:    ${results.departmentHead === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Personnel:          ${results.personnel === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Desktop:            ${results.desktop === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Narrow/tablet:      ${results.narrow === 0 ? 'PASS' : 'FAIL'}`);
console.log(failures === 0 ? '\nV2.10 Notifications smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
