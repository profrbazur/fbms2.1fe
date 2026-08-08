import DocSection from '../components/DocSection.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

export function HeartbeatSection() {
  return (
    <DocSection id="heartbeat" title="Heartbeat">
      <p>
        <code>POST /api/v1/mobile/heartbeat</code> — a small, cheap call that tells the server
        &quot;this tablet is still alive and here&apos;s my app/OS version.&quot; Staff see this in
        the Admin Web&apos;s Live Monitoring page as Online/Offline status.
      </p>
      <CodeBlock label="Request body (both fields optional)">{`{ "appVersion": "1.4.0", "androidVersion": "13" }`}</CodeBlock>
      <p>
        <strong>Why it happens:</strong> without this, staff would have no way to know a tablet has
        gone dark (crashed, lost power, lost Wi-Fi) versus one that&apos;s simply idle waiting for a
        visitor. Call it on a timer — use whatever interval <code>GET /config</code> currently
        returns as <code>heartbeatIntervalSeconds</code> (default 300 seconds/5 minutes) rather than
        hardcoding a number in your app, since an administrator can change it.
      </p>
      <p>
        <strong>Expected response:</strong> <code>200</code> with the server&apos;s recorded{' '}
        <code>lastSeen</code> timestamp. <strong>Failure scenario:</strong> if the device is
        offline, just skip that cycle — don&apos;t queue up missed heartbeats, since a heartbeat
        from an hour ago is worthless once you&apos;re back online. Resume on the normal schedule.
      </p>
    </DocSection>
  );
}

export function ConfigurationRetrievalSection() {
  return (
    <DocSection id="configuration-retrieval" title="Configuration Retrieval">
      <p>
        <code>GET /api/v1/mobile/config</code> — the first real call your app should make after
        activation (and again on every app boot). Returns the small set of settings your kiosk UI
        needs: institution name/logo/colors for branding, how often to heartbeat, the minimum app
        version the server expects, and how long an idle feedback session should sit before your
        app resets to the Home screen.
      </p>
      <CodeBlock label="Response data.config">{`{
  "systemName": "Feedback Management System Demo University",
  "logoUrl": "",
  "primaryColor": "#002E1F",
  "secondaryColor": "#5F5E5E",
  "heartbeatIntervalSeconds": 300,
  "minAppVersion": "1.0.0",
  "feedbackSessionTimeoutSeconds": 120
}`}</CodeBlock>
      <p>
        <strong>Why it happens:</strong> none of this is hardcoded in the app on purpose — an
        administrator can rebrand the whole kiosk fleet or tune timing without you shipping a new
        APK. <strong>Expected behavior:</strong> cache the last successful response locally (e.g.
        DataStore) and paint your UI from the cache immediately on a cold start, then refresh in
        the background — don&apos;t block your splash screen on this network call.
      </p>
      <p>
        <strong>minAppVersion is informational, not enforced.</strong> The server never blocks an
        old app version — it&apos;s your app&apos;s job to compare its own build version against
        this field and show an &quot;please update&quot; prompt if it&apos;s behind.
      </p>
    </DocSection>
  );
}

export function SurveyRetrievalSection() {
  return (
    <DocSection id="survey-retrieval" title="Survey Retrieval">
      <p>
        <code>GET /api/v1/mobile/survey</code> — returns the one survey your tablet should
        currently show, fully expanded with its questions. There is no "list of surveys" endpoint
        — the server decides which single survey applies to your tablet using this precedence
        (first match wins):
      </p>
      <ol className="list-decimal space-y-1 pl-5">
        <li>A published survey assigned specifically to this tablet&apos;s Location</li>
        <li>Otherwise, a published survey assigned to this tablet&apos;s Department</li>
        <li>Otherwise, the one published Global survey (applies to every department)</li>
        <li>If nothing at any level is published: <code>404</code></li>
      </ol>
      <CodeBlock label="Response data (abridged)">{`{
  "survey": {
    "title": "Registrar Office Feedback",
    "assignmentType": "department",
    "status": "published",
    "questionCount": 4
  },
  "questions": [
    {
      "questionText": "How satisfied are you with the registration process?",
      "questionType": "rating",
      "required": true,
      "order": 1,
      "options": []
    }
  ]
}`}</CodeBlock>
      <p>
        <strong>Why it happens this way:</strong> staff can publish/unpublish/archive surveys at
        any time from the Admin Web, and a survey&apos;s assignment can change — your app should
        never assume a survey it fetched five minutes ago is still the right one. Re-fetch this
        endpoint at the start of every new feedback session (or at minimum on every heartbeat
        cycle), and always use the most recently fetched result.
      </p>
      <p>
        <strong>Failure scenario:</strong> if the survey you fetched has since been swapped,
        unpublished, or archived by the time a visitor finishes answering it,{' '}
        <code>POST /feedback</code> will reject the submission with <code>409</code> — see{' '}
        <a href="#feedback-submission" className="underline">
          Feedback Submission
        </a>
        .
      </p>
    </DocSection>
  );
}

export function DynamicQuestionRenderingSection() {
  return (
    <DocSection id="dynamic-question-rendering" title="Dynamic Question Rendering">
      <p>
        The <code>questions</code> array from <code>GET /survey</code> is what your app should
        build its UI from — never hardcode a fixed set of questions in your app, since different
        surveys ask completely different things. There are exactly five <code>questionType</code>{' '}
        values in Version 1, and each needs a different input widget:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-outline-variant">
              <th className="py-2 pr-4 font-semibold text-on-surface">questionType</th>
              <th className="py-2 pr-4 font-semibold text-on-surface">Suggested widget</th>
              <th className="py-2 font-semibold text-on-surface">answer value to send back</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>rating</code></td>
              <td className="py-2 pr-4">1–5 star/number picker</td>
              <td className="py-2">integer, 1–5</td>
            </tr>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>yes_no</code></td>
              <td className="py-2 pr-4">Yes/No toggle or two buttons</td>
              <td className="py-2">boolean</td>
            </tr>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>multiple_choice</code></td>
              <td className="py-2 pr-4">Radio buttons/chips from <code>question.options</code></td>
              <td className="py-2">string — must exactly match one of <code>options</code></td>
            </tr>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>short_text</code></td>
              <td className="py-2 pr-4">Single-line text field</td>
              <td className="py-2">string (empty allowed if not <code>required</code>)</td>
            </tr>
            <tr>
              <td className="py-2 pr-4"><code>long_text</code></td>
              <td className="py-2 pr-4">Multi-line text area</td>
              <td className="py-2">string (empty allowed if not <code>required</code>)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Sort by each question&apos;s <code>order</code> field before rendering. Check{' '}
        <code>required</code> before letting the visitor submit — the server enforces this too
        (missing a required answer is a <code>400</code>), but a good kiosk UI should catch it
        client-side first so the visitor gets instant feedback instead of a round trip.
      </p>
    </DocSection>
  );
}
