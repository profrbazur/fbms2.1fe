/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Covers the Developer Portal (P9.2): documentation renders for every
 * role, the Reload Canonical Dataset card is Super-Admin-only, and a
 * real reload cycle actually removes a real "student test" mobile
 * submission while restoring the canonical 3,000 sessions — verified
 * against Dashboard/Reports/Feedback/Audit Logs, not just the
 * Developer Portal page's own success message. V2.1.1 (Issue 1) also
 * verifies that navigating away from the Developer Portal to Dashboard
 * leaves no stray Mermaid diagram/error node on document.body.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend) with the
 * P9.1 canonical dataset already loaded at least once
 * (npm run canonical:load --prefix backend) — this script submits one
 * extra mobile feedback session itself before reloading, so it does not
 * require the environment to already have extraneous data.
 *
 * Usage:
 *   node e2e/developerPortalSmoke.mjs [frontendBaseUrl] [backendBaseUrl]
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

async function apiJson(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  return res.json();
}

async function login(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.fill('#email', email);
  await page.fill('#password', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {});
}

/** Creates one real, out-of-band mobile feedback submission so the reload has something genuine to remove. */
async function submitExtraneousFeedback(jwt) {
  const tablets = await apiJson('/api/v1/tablets?limit=10', {
    headers: { Authorization: `Bearer ${jwt}` },
  });
  const tablet = tablets.data.tablets.find((t) => t.deviceCode === 'REG-TAB-01');

  const regenerated = await apiJson(`/api/v1/tablets/${tablet._id}/regenerate-token`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${jwt}` },
  });
  const { activationToken } = regenerated.data.tablet;

  const activated = await apiJson('/api/v1/mobile/activate', {
    method: 'POST',
    body: JSON.stringify({ activationToken }),
  });
  const deviceSecret = activated.data.deviceSecret;

  const survey = await apiJson('/api/v1/mobile/survey', {
    headers: { Authorization: `Device ${deviceSecret}` },
  });

  const submitted = await apiJson('/api/v1/mobile/feedback', {
    method: 'POST',
    headers: { Authorization: `Device ${deviceSecret}` },
    body: JSON.stringify({
      surveyId: survey.data.survey._id,
      submittedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      answers: survey.data.questions.map((q) => ({
        questionId: q._id,
        answer:
          q.questionType === 'rating'
            ? 5
            : q.questionType === 'yes_no'
              ? true
              : q.questionType === 'multiple_choice'
                ? q.options[0]
                : 'Smoke test submission.',
      })),
    }),
  });

  return submitted.data.referenceCode;
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(err.message));

try {
  const loginRes = await apiJson('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'superadmin@fbms.test', password: PASSWORD }),
  });
  const jwt = loginRes.data.token;
  const extraneousReferenceCode = await submitExtraneousFeedback(jwt);
  check('Seeded one extraneous mobile feedback submission', Boolean(extraneousReferenceCode), extraneousReferenceCode);

  await login(page, 'superadmin@fbms.test');
  check('Super Admin login reaches /dashboard', page.url().includes('/dashboard'));

  await page.goto(`${BASE}/administration/developer-portal`, { waitUntil: 'networkidle' });
  check('Developer Portal page loads', page.url().includes('/administration/developer-portal'));
  check('"Reload Canonical Dataset" card visible', await page.getByRole('heading', { name: 'Reload Canonical Dataset' }).isVisible());
  check('Introduction section visible', await page.getByRole('heading', { name: 'Introduction' }).isVisible());
  check('Complete Mobile Workflow section visible', await page.getByRole('heading', { name: 'Complete Mobile Workflow' }).isVisible());
  check('Frequently Asked Questions section visible', await page.getByRole('heading', { name: 'Frequently Asked Questions' }).isVisible());
  check(
    'No write controls beyond the Reload button (documentation is read-only)',
    (await page.locator('input:not([type="checkbox"]), textarea').count()) === 0,
  );

  await page.getByRole('button', { name: 'Reload Canonical Dataset' }).click();
  check('Confirmation dialog appears before executing', await page.getByText('This cannot be undone.').isVisible());
  await page.getByRole('button', { name: 'Reload Dataset' }).click();

  await page.waitForSelector('text=Reload complete.', { timeout: 45000 });
  const resultText = await page.getByText('Reload complete.').innerText();
  check('Reload reports removing exactly the extraneous submission', resultText.includes('Removed 1 extra feedback session'), resultText);
  check('Reload reports restoring 3000 canonical sessions', resultText.includes('restored 3000 canonical session'), resultText);

  // StatCard renders <Card><div>icon+label</div><p>value</p></Card> — the
  // label text's own parent is just the icon+label row, not the card, so
  // the value lives in a *sibling* <p>, found via the grandparent.
  async function readStatCardValue(label) {
    const card = page.getByText(label, { exact: true }).locator('xpath=../..');
    return card.locator('p').last().innerText();
  }

  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  const dashboardTotal = await readStatCardValue('Total Feedback');
  check('Dashboard total feedback restored to 3,010', dashboardTotal.includes('3010') || dashboardTotal.includes('3,010'), dashboardTotal);

  // V2.1.1 (Issue 1) — Mermaid used to stage diagram rendering directly
  // on document.body (mermaid.render() with no container argument) and
  // only cleaned that scratch node up on the success path, so a real
  // render failure permanently orphaned a div/iframe as a sibling of the
  // app root, outside React's ownership — surviving this exact
  // Developer Portal -> Dashboard route change. Assert no such stray
  // top-level node exists anywhere in the DOM after navigating away.
  const strayMermaidBodyChildren = await page.evaluate(() =>
    Array.from(document.body.children)
      .filter((el) => el.id && el.id.includes('mermaid-diagram-'))
      .map((el) => el.id),
  );
  check(
    'No Developer Portal/Mermaid/error residue leaked onto document.body after navigating to Dashboard',
    strayMermaidBodyChildren.length === 0,
    strayMermaidBodyChildren.join(', '),
  );

  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  const reportsTotal = await readStatCardValue('Total Feedback');
  check('Reports total feedback restored to 3,010', reportsTotal.includes('3010') || reportsTotal.includes('3,010'), reportsTotal);

  await page.goto(`${BASE}/operations/feedback`, { waitUntil: 'networkidle' });
  await page.getByPlaceholder('Search feedback ID...').fill(extraneousReferenceCode);
  await page.waitForTimeout(700);
  const noLongerFound = await page.getByText('No feedback found').isVisible().catch(() => false);
  check('The extraneous submission is no longer findable in Feedback', noLongerFound);

  await page.goto(`${BASE}/administration/audit-logs`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const auditVisible = await page
    .getByText(/Canonical Demonstration Dataset/i)
    .first()
    .isVisible()
    .catch(() => false);
  check('Audit Logs shows the reload event', auditVisible);

  // Department Head/Personnel: documentation visible, Reload card absent.
  // Log out first — navigating straight to /login while still
  // authenticated just redirects back to /dashboard (PublicRoute).
  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 });
  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/administration/developer-portal`, { waitUntil: 'networkidle' });
  check('Department Head can read the Developer Portal', await page.getByRole('heading', { name: 'Introduction' }).isVisible());
  check(
    'Department Head does not see the Reload Canonical Dataset card',
    !(await page.getByRole('heading', { name: 'Reload Canonical Dataset' }).isVisible().catch(() => false)),
  );

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} catch (err) {
  console.error('Smoke test crashed:', err);
  failures += 1;
} finally {
  await browser.close();
}

console.log(`\n${failures === 0 ? 'Developer Portal smoke test passed.' : `${failures} check(s) FAILED.`}`);
process.exit(failures === 0 ? 0 : 1);
