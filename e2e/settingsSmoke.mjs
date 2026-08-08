/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Extends e2e/organizationSmoke.mjs's pattern to cover the System
 * Settings page (P8.0): renders, Super Admin can edit and persist a
 * safe field (`contactPerson`, restored to its original value before
 * the script exits — this test must never leave the development
 * database modified), logo upload works end-to-end (also restored),
 * Department Head/Personnel see a read-only view, and no console
 * errors occur throughout.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/settingsSmoke.mjs [frontendBaseUrl]
 *   (defaults to http://localhost:5173)
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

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

async function goToSettings(page) {
  await page.goto(`${BASE}/administration/settings`, { waitUntil: 'networkidle' });
}

// A minimal, genuinely valid 1x1 transparent PNG — same fixture used by
// the backend's own upload tests, written to a real temp file so
// Playwright's setInputFiles has real image bytes to attach.
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);
const tempLogoPath = path.join(os.tmpdir(), `fbms-smoke-logo-${Date.now()}.png`);
fs.writeFileSync(tempLogoPath, TINY_PNG_BUFFER);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(err.message));

let originalContactPerson = null;

try {
  await login(page, 'superadmin@fbms.test');
  await goToSettings(page);
  check('Settings page reached', page.url().includes('/administration/settings'));
  check('"Coming Soon" placeholder is gone', (await page.getByText(/coming soon/i).count()) === 0);

  check('Institution Name field visible', await waitVisible(page.getByLabel('Institution Name')));
  check('Contact Person field visible', await waitVisible(page.getByLabel('Contact Person')));
  check('Save Changes button visible for Super Admin', await waitVisible(page.getByRole('button', { name: 'Save Changes' })));
  check('Save Changes starts disabled (no changes yet)', await page.getByRole('button', { name: 'Save Changes' }).isDisabled());

  // --- Edit + persist + restore a safe field ---
  const contactPersonInput = page.getByLabel('Contact Person');
  originalContactPerson = await contactPersonInput.inputValue();

  await contactPersonInput.fill('Smoke Test Administrator');
  check('Save Changes enables after a field changes', !(await page.getByRole('button', { name: 'Save Changes' }).isDisabled()));

  await page.getByRole('button', { name: 'Save Changes' }).click();
  check('Success message shown after save', await waitVisible(page.getByText(/settings updated successfully/i)));

  await page.reload({ waitUntil: 'networkidle' });
  const persistedValue = await page.getByLabel('Contact Person').inputValue();
  check('Edited value persisted after reload', persistedValue === 'Smoke Test Administrator', persistedValue);

  // Restore immediately — this script must not leave the dev DB modified.
  await page.getByLabel('Contact Person').fill(originalContactPerson);
  await page.getByRole('button', { name: 'Save Changes' }).click();
  await waitVisible(page.getByText(/settings updated successfully/i));
  await page.reload({ waitUntil: 'networkidle' });
  const restoredValue = await page.getByLabel('Contact Person').inputValue();
  check('Contact Person restored to its original value', restoredValue === originalContactPerson, restoredValue);
  originalContactPerson = null; // restored — nothing left to clean up on exit

  // --- Branding tab / logo upload ---
  await page.getByRole('tab', { name: 'Branding' }).click();
  check('Primary Color field visible', await waitVisible(page.getByLabel('Primary Color')));

  const uploadInput = page.getByLabel('Upload logo');
  await uploadInput.setInputFiles(tempLogoPath);
  check('Logo upload success message shown', await waitVisible(page.getByText(/logo updated successfully/i)));
  check('Logo preview image is now visible', await waitVisible(page.getByAltText('Institution logo')));

  // Restore: clear the logo back to empty via the same singleton's
  // legacy /organization endpoint (still valid, unchanged since P3.0),
  // authenticated with the token this same browser session already
  // holds — keeps the whole smoke test self-contained in-browser.
  await page.evaluate(async (apiBase) => {
    const token = localStorage.getItem('fbms-auth-token');
    await fetch(`${apiBase}/organization`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ logoUrl: '' }),
    });
  }, 'http://localhost:5000/api/v1');
  await page.reload({ waitUntil: 'networkidle' });
  check('Logo restored to empty after cleanup', (await page.getByAltText('Institution logo').count()) === 0);

  // --- Operations / Preview tabs ---
  await page.getByRole('tab', { name: 'Operations' }).click();
  check('Mobile Heartbeat Interval field visible', await waitVisible(page.getByLabel(/mobile heartbeat interval/i)));
  check('Default Trend Window field visible', await waitVisible(page.getByLabel(/default trend window/i)));

  await page.getByRole('tab', { name: 'Preview' }).click();
  check('Live Theme Preview section visible', await waitVisible(page.getByText('Live Theme Preview')));
  check('Current Logo section visible', await waitVisible(page.getByText('Current Logo')));

  check(
    'No write controls leaked anywhere on the page beyond Save/Reset/Upload',
    (await page.getByRole('button', { name: /^delete/i }).count()) === 0,
  );

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'));

  // --- Read-only roles ---
  await login(page, 'registrar.head@fbms.test');
  await goToSettings(page);
  check('Department Head reaches Settings', page.url().includes('/administration/settings'));
  check('Department Head sees Institution Name (read access)', await waitVisible(page.getByLabel('Institution Name')));
  check('Department Head does not see Save Changes', (await page.getByRole('button', { name: 'Save Changes' }).count()) === 0);
  check('Department Head does not see Reset Changes', (await page.getByRole('button', { name: 'Reset Changes' }).count()) === 0);
  check('Department Head\'s Institution Name field is disabled', await page.getByLabel('Institution Name').isDisabled());

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});

  await login(page, 'library.staff1@fbms.test');
  await goToSettings(page);
  check('Personnel reaches Settings', page.url().includes('/administration/settings'));
  check('Personnel does not see Save Changes', (await page.getByRole('button', { name: 'Save Changes' }).count()) === 0);
  check('Personnel\'s Institution Name field is disabled', await page.getByLabel('Institution Name').isDisabled());

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  // Best-effort final safety net: if an earlier step failed before the
  // restore ran, put the original value back rather than leaving the
  // dev DB silently modified.
  if (originalContactPerson !== null) {
    try {
      await page.evaluate(
        async ({ apiBase, value }) => {
          const token = localStorage.getItem('fbms-auth-token');
          await fetch(`${apiBase}/settings`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ contactPerson: value }),
          });
        },
        { apiBase: 'http://localhost:5000/api/v1', value: originalContactPerson },
      );
      console.log(`(cleanup) restored contactPerson to "${originalContactPerson}"`);
    } catch {
      console.log('(cleanup) WARNING: could not confirm contactPerson was restored — check manually.');
    }
  }
  fs.rm(tempLogoPath, { force: true }, () => {});
  await browser.close();
}

console.log(failures === 0 ? '\nSettings smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
