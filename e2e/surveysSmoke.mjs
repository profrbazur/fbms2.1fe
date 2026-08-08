/**
 * Optional manual smoke test — NOT part of `npm test`.
 *
 * Extends e2e/smoke.mjs's pattern to cover the Surveys page (P4.0):
 * Super Admin sees the seeded surveys with correct status/question
 * counts, a full create -> add question -> publish -> unpublish ->
 * archive cycle works end to end through SurveyDrawer, and a
 * Department Head sees only Global + their own department's surveys,
 * strictly read-only. The test survey is archived (not deleted — this
 * module has no DELETE endpoint by design) at the end so the
 * development database is left in a known, non-cluttering state.
 *
 * Requires (start these yourself first, in separate terminals):
 *   backend:  npm run start   (or npm run dev)
 *   frontend: npm run dev
 *
 * Requires a seeded database (npm run seed --prefix backend).
 *
 * Usage:
 *   node e2e/surveysSmoke.mjs [frontendBaseUrl]
 *   (defaults to http://localhost:5173)
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5173';
const PASSWORD = process.env.SMOKE_PASSWORD || 'Passw0rd!123';
const TEST_SURVEY_TITLE = `Smoke Test Survey ${Date.now().toString().slice(-6)}`;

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

  await page.goto(`${BASE}/master-data/surveys`, { waitUntil: 'networkidle' });
  check('Surveys page loads', page.url().includes('/master-data/surveys'));
  check('"Coming Soon" placeholder is gone', (await page.getByText(/coming soon/i).count()) === 0);
  check('Seeded Global survey visible', await waitVisible(page.getByText('General Service Feedback')));
  check('Seeded Registrar survey visible', await waitVisible(page.getByText('Registrar Office Feedback')));
  check('Seeded Library survey (draft) visible', await waitVisible(page.getByText('Library Services Feedback')));
  check(
    'Create Survey control visible for Super Admin',
    await page.getByRole('button', { name: /create survey/i }).isVisible(),
  );

  await page.getByRole('button', { name: /create survey/i }).click();
  check('Survey drawer opens', await waitVisible(page.getByLabel(/survey title/i)));
  check('Questions section is hidden before the survey is created', (await page.getByRole('heading', { name: /^questions/i }).count()) === 0);

  const dialog = page.getByRole('dialog');
  await page.getByLabel(/survey title/i).fill(TEST_SURVEY_TITLE);
  await dialog.getByRole('button', { name: /create survey/i }).click();

  check('Questions section appears immediately after creating the survey', await waitVisible(page.getByRole('heading', { name: /^questions/i })));

  await page.getByRole('button', { name: /add question/i }).click();
  await page.getByLabel(/new question text/i).fill('How would you rate this smoke test?');
  await page.getByRole('button', { name: /^add question$/i }).click();
  await page.waitForTimeout(300); // allow the question list to reload after save

  const questionTextInputs = page.locator('input[id^="question-text-"]');
  const questionInputCount = await questionTextInputs.count();
  let newQuestionFound = false;
  for (let i = 0; i < questionInputCount; i += 1) {
    const value = await questionTextInputs.nth(i).inputValue();
    if (/how would you rate this smoke test/i.test(value)) {
      newQuestionFound = true;
      break;
    }
  }
  check('Newly added question appears in the editor', newQuestionFound);

  await page.getByRole('button', { name: /^close$/i }).click();
  check('New survey appears in the table after closing the drawer', await waitVisible(page.getByText(TEST_SURVEY_TITLE)));

  const row = page.locator('tr', { has: page.getByText(TEST_SURVEY_TITLE) });
  await row.getByRole('button', { name: /^publish/i }).click();
  check('Publish confirmation dialog opens', await waitVisible(page.getByText(/publish survey\?/i)));
  await page.getByRole('button', { name: /^publish$/i }).click();
  check('Survey status becomes Published', await waitVisible(row.getByText('Published')));

  await row.getByRole('button', { name: /^unpublish/i }).click();
  check('Survey status returns to Draft after unpublishing', await waitVisible(row.getByText('Draft')));

  await row.getByRole('button', { name: /^edit/i }).click();
  check('Editing is available again once unpublished', await waitVisible(page.getByLabel(/survey title/i)));
  check('Survey title field is enabled in draft state', await page.getByLabel(/survey title/i).isEnabled());
  await page.getByRole('button', { name: /^close$/i }).click();

  // Cleanup: archive the smoke-test survey (no DELETE endpoint exists
  // by design — archiving is the only terminal lifecycle transition).
  await row.getByRole('button', { name: /^archive/i }).click();
  await page.getByRole('button', { name: /^archive$/i }).click();
  check('Smoke-test survey archived for cleanup', await waitVisible(row.getByText('Archived')));

  await page.getByLabel('Logout').first().click();
  await page.waitForURL('**/login', { timeout: 10000 }).catch(() => {});
  check('Logout returns to /login', page.url().includes('/login'));

  await login(page, 'registrar.head@fbms.test');
  await page.goto(`${BASE}/master-data/surveys`, { waitUntil: 'networkidle' });
  check('Department Head sees the Global survey', await waitVisible(page.getByText('General Service Feedback')));
  check('Department Head sees their own department survey', await waitVisible(page.getByText('Registrar Office Feedback')));
  check(
    'Department Head does not see another department\'s survey',
    (await page.getByText('Library Services Feedback').count()) === 0,
  );
  check(
    'Department Head does not see Create Survey',
    (await page.getByRole('button', { name: /create survey/i }).count()) === 0,
  );
  check(
    'Department Head sees only a read-only View action, no lifecycle buttons',
    (await page.getByRole('button', { name: /^publish/i }).count()) === 0 &&
      (await page.getByRole('button', { name: /^archive/i }).count()) === 0,
  );

  await page.getByRole('button', { name: /view general service feedback/i }).click();
  check('Department Head sees the drawer in read-only mode', await page.getByLabel(/survey title/i).isDisabled());

  check('No unhandled browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nSurveys smoke test passed.' : `\n${failures} smoke check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
