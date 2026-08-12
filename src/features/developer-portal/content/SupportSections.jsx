import DocSection from '../components/DocSection.jsx';

export function TroubleshootingSection() {
  const rows = [
    {
      symptom: 'Every request returns 401, even right after activation',
      cause: 'Sending Authorization: Bearer <deviceSecret> instead of Authorization: Device <deviceSecret>, or sending it to /activate itself.',
      fix: '/activate takes no Authorization header at all. Every other endpoint needs the Device scheme, never Bearer.',
    },
    {
      symptom: 'POST /activate always returns 401, even with a fresh-looking token',
      cause: 'The token was already used once (single-use), or was mistyped.',
      fix: 'Ask an administrator for a brand-new Activation Token from the Tablets page — a used token can never be reused, even by the same device.',
    },
    {
      symptom: 'GET /survey returns 404',
      cause: 'No survey is currently published for this tablet\'s Location, Department, or Global.',
      fix: 'This is expected if nothing has been published yet — show a "waiting for a survey" screen. Ask an administrator to publish a survey (Surveys page, Admin Web) if this persists.',
    },
    {
      symptom: 'POST /feedback returns 409',
      cause: 'The survey your app fetched has since been unpublished, archived, or swapped for a different one.',
      fix: 'Re-fetch GET /survey and show the visitor the current questions instead — never retry the same surveyId blindly.',
    },
    {
      symptom: 'POST /feedback returns 400 on a required question',
      cause: 'A question with required: true had no matching entry in your answers array.',
      fix: 'Client-side validate required questions before allowing submit — check GET /survey\'s response for each question\'s required flag.',
    },
    {
      symptom: 'Data looks wrong / cluttered while testing',
      cause: 'Your own test submissions are mixed in with the demo dataset.',
      fix: 'Ask a Super Admin to use this page\'s Reload Canonical Dataset button — it removes everything submitted after the canonical baseline.',
    },
  ];

  return (
    <DocSection id="troubleshooting" title="Troubleshooting">
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.symptom} className="rounded-lg border border-outline-variant p-3">
            <p className="font-semibold text-on-surface">{row.symptom}</p>
            <p className="mt-1"><span className="font-medium text-on-surface">Likely cause:</span> {row.cause}</p>
            <p className="mt-1"><span className="font-medium text-on-surface">Fix:</span> {row.fix}</p>
          </div>
        ))}
      </div>
    </DocSection>
  );
}

export function BestPracticesSection() {
  const items = [
    'Never hardcode a survey, a question list, or a heartbeat interval — always fetch them from the API so an administrator can change behavior without a new app release.',
    'Store the Device Secret only in Android Keystore-backed secure storage, never plain SharedPreferences, never logged, never shown on screen after activation.',
    'Treat every network call as something that can fail — always design the loading, empty, and error states for a screen before you design the success state.',
    'Cache GET /config and the last-fetched survey so your kiosk still shows something sensible if the network briefly drops.',
    'Re-fetch the active survey before starting a new feedback session — don\'t trust a survey you fetched more than a few minutes ago.',
    'Do not build automatic retry logic around POST /feedback in Version 1 — there is no deduplication yet, so a blind retry can create a duplicate session.',
    'Keep your Android app\'s networking layer centralized (one interceptor, one API service definition) so the Authorization header can never be forgotten at a single call site.',
  ];

  return (
    <DocSection id="best-practices" title="Best Practices">
      <ul className="list-disc space-y-1 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </DocSection>
  );
}

export function FaqSection() {
  const faqs = [
    {
      q: 'Do I need a username and password for my Android app?',
      a: 'No. Your app authenticates as a device (Activation Token → Device Secret), never as a person. Usernames/passwords are only for the staff Admin Web app.',
    },
    {
      q: 'Can I see a list of all surveys, to let the kiosk operator pick one?',
      a: 'No such endpoint exists. GET /survey always returns exactly the one survey your specific tablet should currently show — the server decides, your app just displays it.',
    },
    {
      q: 'How do I know if my Device Secret has expired?',
      a: 'It never expires on a timer. It only stops working if an administrator deactivates the tablet (403) or regenerates its Activation Token (401 on your next call) — in either case, re-activation with a new token is required.',
    },
    {
      q: 'Can two tablets share one Activation Token or Device Secret?',
      a: 'No. Each tablet has its own unique Activation Token and, after activation, its own unique Device Secret. Sharing one between physical devices is not supported and will behave unpredictably (whichever device activates first "wins" the token).',
    },
    {
      q: 'What happens if I submit feedback while offline?',
      a: 'POST /feedback requires connectivity — there is no offline queue yet in Version 1 (POST /sync is a reserved placeholder that does nothing). Hold submissions locally and retry once online, accepting the duplicate-on-retry risk described in Feedback Submission.',
    },
    {
      q: 'My test data is cluttering the demo — can I clean it up myself?',
      a: 'Only a Super Admin can run Reload Canonical Dataset (top of this page). Ask your instructor/administrator if you need the environment reset.',
    },
  ];

  return (
    <DocSection id="faq" title="Frequently Asked Questions">
      <div className="space-y-4">
        {faqs.map((item) => (
          <div key={item.q}>
            <p className="font-semibold text-on-surface">{item.q}</p>
            <p className="mt-1">{item.a}</p>
          </div>
        ))}
      </div>
    </DocSection>
  );
}

export function ReferenceLinksSection() {
  const links = [
    { label: 'docs/MOBILE_PROTOCOL.md', description: 'The full standalone protocol contract this page is kept consistent with — auth model, header scheme, request/response envelopes, error codes, versioning.' },
    { label: 'docs/MOBILE_API_HANDOFF.md', description: 'Per-endpoint tested status, verification dates, and full test checklists — including the "Approved Mobile Endpoints — V2 (Staff PIN Kiosk)" section, the authoritative reference if you are targeting /api/v2/mobile/* instead of the V1 contract this page documents.' },
    { label: 'docs/ANDROID_ARCHITECTURE.md', description: 'How the reference Android project (mobile/) is structured — MVVM, networking, secure storage.' },
    { label: 'docs/ANDROID_API_USAGE.md', description: 'Exactly how the reference Android project calls these endpoints today, with real code references.' },
    { label: 'docs/KIOSK_REQUIREMENTS.md', description: 'Kiosk-mode/device-setup requirements for a physical tablet deployment.' },
    { label: 'docs/DATA_MODEL.md', description: 'Full field-level detail for every entity these endpoints read or write (Survey, Question, FeedbackSession, FeedbackAnswer, Tablet).' },
  ];

  return (
    <DocSection id="reference-links" title="Reference Links">
      <p>
        These live in the project repository (not linked here as clickable URLs, since they are
        local files, not hosted pages) — ask your instructor for repository access if you don&apos;t
        have it yet.
      </p>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.label}>
            <code className="font-semibold text-on-surface">{link.label}</code>
            <span className="block text-on-surface-variant">{link.description}</span>
          </li>
        ))}
      </ul>
    </DocSection>
  );
}
