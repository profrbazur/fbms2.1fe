/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Covers V2.1 (OpenAPI/Swagger Integration): the Developer Portal's new
 * API Explorer card links out correctly, /api-docs actually renders
 * Swagger UI with the real endpoint groups, /openapi.json is fetchable
 * JSON, and none of this weakens /api/v1's own auth. Entirely read-only —
 * safe to re-run against a shared/development environment.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Usage:
 *   node e2e/swaggerUiSmoke.mjs [frontendBaseUrl] [backendBaseUrl]
 *   (default http://localhost:5173 / http://localhost:5000)
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const API_BASE = process.argv[3] || 'http://localhost:5000';
const PASSWORD = process.env.SMOKE_PASSWORD || 'Passw0rd!123';

let failures = 0;
const consoleErrors = [];

function check(name, condition, detail = '') {
  const pass = Boolean(condition);
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'} - ${name}${detail ? ' :: ' + detail : ''}`);
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(err.message));

try {
  // --- /openapi.json is a plain, fetchable machine-readable spec ---
  const specRes = await fetch(`${API_BASE}/openapi.json`);
  const spec = await specRes.json();
  check('GET /openapi.json returns 200', specRes.status === 200);
  check('Spec declares OpenAPI 3.x', /^3\./.test(spec.openapi));
  check('Spec documents the Mobile API tag', spec.tags?.some((t) => t.name === 'Mobile API'));
  check('Spec never includes a passwordHash schema property', !JSON.stringify(spec.components?.schemas).includes('"passwordHash"'));

  // --- /api/v1 auth is unaffected by the docs routes existing ---
  const auditRes = await fetch(`${API_BASE}/api/v1/audit-logs`);
  check('Protected /api/v1 route still requires auth (401) with docs enabled', auditRes.status === 401);

  // --- Swagger UI itself renders in a real browser ---
  await page.goto(`${API_BASE}/api-docs/`, { waitUntil: 'networkidle' });
  check('Swagger UI page title is correct', (await page.title()) === 'FBMS API Explorer');
  check('Swagger UI renders the "Mobile API" tag group', await page.getByText('Mobile API', { exact: false }).first().isVisible());
  check('Swagger UI renders the "Authentication" tag group', await page.getByText('Authentication', { exact: false }).first().isVisible());
  check('Swagger UI shows the FBMS API title', await page.getByText('FBMS API', { exact: false }).first().isVisible());

  // --- Developer Portal links out to it ---
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.fill('#email', 'superadmin@fbms.test');
  await page.fill('#password', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {});

  await page.goto(`${BASE}/administration/developer-portal`, { waitUntil: 'networkidle' });
  check('Developer Portal page loads', page.url().includes('/administration/developer-portal'));
  check('API Explorer card is visible', await page.getByRole('heading', { name: 'API Explorer (Swagger)' }).isVisible());

  const explorerLink = page.getByRole('link', { name: /open api explorer/i });
  check('"Open API Explorer" link points at /api-docs', (await explorerLink.getAttribute('href'))?.includes('/api-docs'));
  check('"Open API Explorer" link opens in a new tab', (await explorerLink.getAttribute('target')) === '_blank');

  const specLink = page.getByRole('link', { name: 'openapi.json' });
  check('"openapi.json" link points at /openapi.json', (await specLink.getAttribute('href'))?.includes('/openapi.json'));

  check('Existing Developer Portal documentation still renders (no regression)', await page.getByRole('heading', { name: 'Introduction' }).isVisible());
  check('Reload Canonical Dataset card still visible for Super Admin (no regression)', await page.getByRole('heading', { name: 'Reload Canonical Dataset' }).isVisible());

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} catch (err) {
  console.error('Smoke test crashed:', err);
  failures += 1;
} finally {
  await browser.close();
}

console.log(`\n${failures === 0 ? 'Swagger UI smoke test passed.' : `${failures} check(s) FAILED.`}`);
process.exit(failures === 0 ? 0 : 1);
