import DocSection from '../components/DocSection.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

export function FeedbackSubmissionSection() {
  return (
    <DocSection id="feedback-submission" title="Feedback Submission">
      <p>
        <code>POST /api/v1/mobile/feedback</code> — submits one completed, anonymous feedback
        session. This is the one call your entire app exists to make.
      </p>
      <CodeBlock label="Request body">{`{
  "surveyId": "...",
  "submittedAt": "2026-08-06T09:00:00.000Z",
  "completedAt": "2026-08-06T09:02:00.000Z",
  "answers": [
    { "questionId": "...", "answer": 5 },
    { "questionId": "...", "answer": "Enrollment" },
    { "questionId": "...", "answer": true },
    { "questionId": "...", "answer": "Great service." }
  ]
}`}</CodeBlock>
      <p>
        <strong>You never send <code>departmentId</code> or <code>locationId</code></strong> —
        sending either is rejected outright. The server always figures out where the feedback came
        from based on which tablet (i.e. which Device Secret) submitted it — that&apos;s the whole
        point of device authentication, and it means a visitor&apos;s feedback can&apos;t be spoofed
        into the wrong department. Likewise, <code>durationSeconds</code> and the human-readable
        reference code (e.g. <code>FB-2026-000011</code>) are always computed server-side.
      </p>
      <p>
        <strong>Rejection rules to build your client-side validation against:</strong>
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <code>surveyId</code> must exactly equal whichever survey <code>GET /survey</code> would
          resolve <em>right now</em> — if it changed since you fetched it, you get{' '}
          <code>409</code> (see Synchronization Flow, below, for how to handle this).
        </li>
        <li>Every <code>answers[].questionId</code> must belong to that survey — otherwise <code>400</code>.</li>
        <li>Every question marked <code>required: true</code> needs an answer — otherwise <code>400</code>.</li>
        <li>
          Each answer&apos;s value must match its question&apos;s type (see Dynamic Question
          Rendering) — otherwise <code>400</code>.
        </li>
      </ul>
      <p>
        <strong>Known Version 1 limitation — no automatic retry.</strong> There is no
        idempotency/deduplication key yet. If your app retries a submission after losing the
        response (but the server actually already saved it), you will create a{' '}
        <strong>second</strong> feedback session. Prefer showing the kiosk operator a manual
        &quot;resend?&quot; confirmation over silently auto-retrying.
      </p>
    </DocSection>
  );
}

export function SynchronizationFlowSection() {
  return (
    <DocSection id="synchronization-flow" title="Synchronization Flow">
      <p>
        <code>POST /api/v1/mobile/sync</code> — reserved for a future offline-queue feature.{' '}
        <strong>In Version 1 it does nothing</strong> beyond acknowledging whatever you send it;
        it never actually reconciles a queue of pending feedback.
      </p>
      <CodeBlock label="Request (optional)">{`{ "pendingFeedback": [] }`}</CodeBlock>
      <CodeBlock label="Response — always the same shape, regardless of what you sent">{`{
  "success": true,
  "message": "Sync acknowledged. Offline synchronization is not yet implemented.",
  "data": { "processed": 0, "syncedAt": "2026-08-06T09:00:00.000Z" }
}`}</CodeBlock>
      <p>
        <strong>Do not build a real offline queue against this endpoint yet</strong> — it is safe
        to call (it will never error on a well-formed body), but nothing you send it is actually
        processed. If your project requires offline support, the practical approach today is: hold
        unsent feedback locally, and retry <code>POST /feedback</code> directly once connectivity
        returns — accepting the duplicate-submission risk described above until a future backend
        phase adds real idempotency.
      </p>
    </DocSection>
  );
}

export function CommonErrorResponsesSection() {
  return (
    <DocSection id="common-error-responses" title="Common Error Responses">
      <p>Every error, on every <code>/mobile/*</code> endpoint, looks like this:</p>
      <CodeBlock>{`{
  "success": false,
  "message": "Human-readable description.",
  "errors": [
    { "field": "activationToken", "message": "activationToken is required." }
  ]
}`}</CodeBlock>
      <p><code>errors</code> is always present — an empty array when there&apos;s nothing field-specific to report (e.g. a 401/403/404/409).</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-outline-variant">
              <th className="py-2 pr-4 font-semibold text-on-surface">Status</th>
              <th className="py-2 font-semibold text-on-surface">What it means here</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>400</code></td>
              <td className="py-2">Malformed request — missing/invalid/unknown field, or an answer that fails validation.</td>
            </tr>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>401</code></td>
              <td className="py-2">Missing/malformed <code>Authorization</code> header, an invalid or already-used Activation Token, or a Device Secret that matches no tablet.</td>
            </tr>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>403</code></td>
              <td className="py-2">The Activation Token was valid, but the tablet has been deactivated by an administrator.</td>
            </tr>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>404</code></td>
              <td className="py-2">No published survey is available for this tablet at any level (<code>GET /survey</code> only).</td>
            </tr>
            <tr className="border-b border-outline-variant/60">
              <td className="py-2 pr-4"><code>409</code></td>
              <td className="py-2">The submitted <code>surveyId</code> is no longer the active survey (<code>POST /feedback</code> only).</td>
            </tr>
            <tr>
              <td className="py-2 pr-4"><code>500</code></td>
              <td className="py-2">Unexpected server error. Never includes a stack trace — if you see one, that itself is a bug worth reporting.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <strong>A deliberate design choice:</strong> <code>401</code> is used for both
        &quot;this Activation Token never existed&quot; and &quot;this token was already
        used&quot;, with the exact same message. This is intentional — it stops someone from being
        able to guess valid tokens by noticing a different error message. Don&apos;t try to detect
        the difference in your app; treat both the same way (show a generic &quot;invalid or
        already-used code&quot; message and let the visitor/operator try a fresh token).
      </p>
    </DocSection>
  );
}
