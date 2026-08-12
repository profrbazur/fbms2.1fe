import DocSection from '../components/DocSection.jsx';
import MermaidDiagram from '../components/MermaidDiagram.jsx';

export function IntroductionSection() {
  return (
    <DocSection id="introduction" title="Introduction">
      <p>
        Welcome! This page is written for a <strong>Mobile Development student</strong> building
        the FBMS Android kiosk app — the tablet visitors tap to leave feedback. It walks through
        every step your app needs to talk to the FBMS backend, in the order you&apos;ll actually
        build them, with real request/response examples pulled directly from the working
        implementation (not a mockup).
      </p>
      <p>
        You should not need to ask an instructor how an endpoint behaves — if something here ever
        disagrees with what the server actually does, the server is correct and this page has a
        bug (please report it). Everything on this page is <strong>read-only reference
        material</strong> — nothing you do here changes the backend, except the one clearly-marked
        &quot;Reload Canonical Dataset&quot; button at the top of this page, which only a Super
        Admin can use.
      </p>
      <p className="rounded-lg border border-outline-variant bg-surface-container p-3">
        <strong>Version note:</strong> this page walks through the <strong>V1</strong>{' '}
        kiosk protocol (<code>/api/v1/mobile/*</code>) — still the exact contract the existing{' '}
        <code>mobile/</code> Android project implements today, and a perfectly valid starting
        point to learn how device authentication and feedback submission work. A newer, currently
        in production <strong>V2</strong> kiosk protocol (<code>/api/v2/mobile/*</code>) also
        exists, adding Staff PIN login and service/respondent-type attribution — if you are
        starting a <em>new</em> Android project (e.g. a future <code>mobilev2</code>), confirm
        with your instructor which contract it should target before building against the examples
        below. See the API Endpoints section further down, the Swagger &quot;Mobile API
        V2&quot; tag, and <code>docs/MOBILE_API_HANDOFF.md</code> for the V2 contract.
      </p>
    </DocSection>
  );
}

export function OverviewSection() {
  return (
    <DocSection id="overview" title="Overview of FBMS">
      <p>
        FBMS (Feedback Management System) collects feedback from visitors at physical service
        counters — currently a Registrar office and a Library — using Android tablets mounted as
        kiosks. Each tablet shows a short survey; a visitor answers it and taps submit. Staff then
        review that feedback, and leadership reviews trends, through a separate web application.
      </p>
      <p>Three kinds of &quot;client&quot; talk to the same backend, but never the same way:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <strong>The Admin Web app</strong> (React) — used by staff. Logs in with an email and
          password and gets a JWT. This is <em>not</em> what your Android app will do.
        </li>
        <li>
          <strong>Your Android kiosk app</strong> — has no human login at all. It authenticates as
          a <em>device</em>, not a person (see Authentication, below).
        </li>
        <li>
          <strong>The database</strong> — your app never talks to it directly. Every single thing
          your app does goes through the REST API described on this page.
        </li>
      </ul>
    </DocSection>
  );
}

export function SystemArchitectureSection() {
  const diagram = `flowchart LR
  A["Android Kiosk App\n(your project)"] -->|"HTTPS REST"| B["Express REST API\n/api/v1/mobile/*"]
  C["React Admin Web App"] -->|"HTTPS REST"| D["Express REST API\n/api/v1/*"]
  B --> E[("MongoDB Atlas")]
  D --> E`;

  return (
    <DocSection id="system-architecture" title="System Architecture">
      <p>
        FBMS is a standard three-tier web application: your Android app and the Admin Web app are
        both just REST API clients — neither ever touches the database directly, and neither ever
        contains the &quot;real&quot; business rules (like which survey is currently active). The
        server is always the source of truth.
      </p>
      <MermaidDiagram id="architecture" title="High-level architecture" definition={diagram} />
      <p>
        Your app only ever calls paths under <code>/api/v1/mobile/*</code>. You will never call
        (and never need to know about) the staff-only endpoints under plain <code>/api/v1/*</code>{' '}
        — those require a staff login your app doesn&apos;t have.
      </p>
    </DocSection>
  );
}
