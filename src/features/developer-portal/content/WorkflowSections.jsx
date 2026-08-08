import DocSection from '../components/DocSection.jsx';
import MermaidDiagram from '../components/MermaidDiagram.jsx';

export function CompleteMobileWorkflowSection() {
  const diagram = `flowchart TD
  A["Tablet Activation\n(once, POST /activate)"] --> B["Configuration\n(GET /config)"]
  B --> C["Survey Retrieval\n(GET /survey)"]
  C --> D["Dynamic Question Rendering\n(build UI from questions[])"]
  D --> E["Feedback Submission\n(POST /feedback)"]
  E --> C
  B -.->|"every heartbeatIntervalSeconds"| F["Heartbeat\n(POST /heartbeat)"]
  F -.-> B`;

  return (
    <DocSection id="complete-mobile-workflow" title="Complete Mobile Workflow">
      <p>
        Putting everything above together — this is the full lifecycle of your app, from first
        boot to steady-state operation:
      </p>
      <MermaidDiagram id="complete-workflow" title="End-to-end kiosk workflow" definition={diagram} />
      <ol className="list-decimal space-y-1 pl-5">
        <li>Administrator gives you an Activation Token; your app exchanges it for a Device Secret (once).</li>
        <li>App fetches Config to paint its shell and learn timing settings.</li>
        <li>App fetches the currently active Survey for this tablet.</li>
        <li>App renders the survey&apos;s questions dynamically, based on each question&apos;s type.</li>
        <li>Visitor answers and submits; app calls Feedback Submission.</li>
        <li>App returns to a Home/idle screen and re-fetches Survey before the next visitor, in case it changed.</li>
        <li>In the background, on a timer, the app sends Heartbeat so staff can see it&apos;s online.</li>
      </ol>
    </DocSection>
  );
}

export function DevelopmentChecklistSection() {
  const items = [
    'Get an Activation Token from an administrator (Tablets page, Admin Web) — or use the Developer Portal\'s "Reload Canonical Dataset" first if you need a clean environment.',
    'Implement POST /activate; securely store the returned deviceSecret (Android Keystore, never plain SharedPreferences).',
    'Install a network interceptor that attaches Authorization: Device <deviceSecret> to every request except /activate.',
    'Implement GET /config; cache it locally and use the cache on a cold start before the network call resolves.',
    'Implement GET /survey; handle the 404 "nothing published" case with a clear waiting-room message, not a crash.',
    'Build a dynamic question renderer driven entirely by questionType — never hardcode a survey\'s questions.',
    'Implement POST /feedback; validate required questions client-side before allowing submit.',
    'Handle the 409 "survey changed" case on submit by re-fetching /survey and asking the visitor to redo the survey.',
    'Implement POST /heartbeat on the interval GET /config reports (do not hardcode 300 seconds).',
    'Test the "tablet deactivated mid-session" case (403) — an administrator can deactivate a tablet from Tablets Management at any time.',
    'Never send departmentId or locationId in a feedback submission — the server derives both and rejects them as unknown fields.',
    'Read Common Error Responses and make sure every one of the 400/401/403/404/409/500 cases has a real, user-facing message in your app — never a raw stack trace or blank screen.',
  ];

  return (
    <DocSection id="development-checklist" title="Development Checklist">
      <p>Work through this list roughly top to bottom as you build your app:</p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <input type="checkbox" disabled className="mt-1" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </DocSection>
  );
}
