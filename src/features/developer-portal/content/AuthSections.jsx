import DocSection from '../components/DocSection.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import MermaidDiagram from '../components/MermaidDiagram.jsx';

export function AuthenticationSection() {
  return (
    <DocSection id="authentication" title="Authentication">
      <p>
        A tablet is <strong>not</strong> a user account. It never logs in with an email/password
        and never receives a JWT — that scheme (<code>Authorization: Bearer &lt;jwt&gt;</code>) is
        for staff using the Admin Web app only, and your app should never send or receive one.
      </p>
      <p>Instead, a tablet has its own two-credential lifecycle:</p>
      <ol className="list-decimal space-y-2 pl-5">
        <li>
          <strong>Activation Token</strong> (e.g. <code>TAB-8BC7LPV2</code>) — a short code an
          administrator generates for a specific tablet in the Admin Web and gives you to type in
          once, during setup. It can only be used <strong>one time</strong>.
        </li>
        <li>
          <strong>Device Secret</strong> — a long, permanent credential your app receives in
          exchange for that Activation Token. You store it securely on the device (Android
          Keystore) and send it with every request after that.{' '}
          <strong>It is shown to you exactly once</strong> — there is no &quot;forgot my
          secret&quot; endpoint. If you lose it, an administrator must issue you a new Activation
          Token.
        </li>
      </ol>
      <p>
        Every endpoint except <code>POST /activate</code> requires this header:
      </p>
      <CodeBlock>Authorization: Device &lt;deviceSecret&gt;</CodeBlock>
      <p>
        Why not just use a JWT like the web app? A JWT is designed to expire — good for a human
        session, bad for a kiosk that needs to keep working for months without anyone
        &quot;logging back in.&quot; A Device Secret only stops working when an administrator
        deliberately revokes it (by regenerating the tablet&apos;s Activation Token).
      </p>
    </DocSection>
  );
}

export function DeviceActivationFlowSection() {
  const diagram = `sequenceDiagram
  participant Admin as Administrator (Admin Web)
  participant App as Your Android App
  participant API as FBMS API

  Admin->>App: Gives you an Activation Token (e.g. TAB-8BC7LPV2)
  App->>API: POST /api/v1/mobile/activate { activationToken }
  API-->>App: 201 Created — { deviceSecret, tablet }
  App->>App: Save deviceSecret in Android Keystore
  App->>API: Every future request includes\nAuthorization: Device <deviceSecret>`;

  return (
    <DocSection id="device-activation-flow" title="Device Activation Flow">
      <p>
        This is the very first thing your app does, and it only ever happens once per tablet
        (until an administrator resets it). Ask the person setting up the tablet to type in the
        Activation Token an administrator gave them.
      </p>
      <MermaidDiagram id="activation-flow" title="Activation sequence" definition={diagram} />
      <p>
        <strong>Why it happens this way:</strong> the token is short and human-typeable on purpose
        (someone has to type it on a tablet), but it&apos;s single-use and short-lived by
        convention, so it&apos;s safe even if someone glances over a shoulder while it&apos;s being
        entered. The Device Secret it&apos;s traded for is long and never meant to be typed by a
        human — your app should treat it like a password and never log it, display it, or send it
        anywhere except this API&apos;s <code>Authorization</code> header.
      </p>
      <p>
        <strong>What can go wrong:</strong> the token was mistyped or already used before (both
        give the exact same <code>401</code> error message — the server deliberately doesn&apos;t
        tell you which, so nobody can guess valid tokens by trial and error), or the tablet was
        deactivated by an administrator before you activated it (<code>403</code>, with a clearer
        message since this isn&apos;t a guessing-safety concern). See{' '}
        <a href="#device-activation" className="underline">
          Sample Request/Response
        </a>{' '}
        below for the exact shapes.
      </p>
    </DocSection>
  );
}

export function TabletAuthenticationSection() {
  return (
    <DocSection id="tablet-authentication" title="Tablet Authentication">
      <p>
        Once activated, attach this header to <strong>every single request</strong> except{' '}
        <code>POST /activate</code> itself:
      </p>
      <CodeBlock>Authorization: Device dvc_9f3a...redacted...</CodeBlock>
      <p>
        The most robust way to do this (and how the reference Android project, in{' '}
        <code>mobile/</code>, actually does it) is with a single OkHttp interceptor installed once
        for your whole network client — so no individual API call site can ever forget the header.
        Never attach a Device Secret to a request that also needs the staff{' '}
        <code>Bearer</code> scheme, and never attach a JWT to a <code>/mobile/*</code> request —
        the server always rejects a mismatched scheme, and mixing them up is the single most common
        early bug student teams hit.
      </p>
      <p>
        If a request&apos;s Device Secret is missing, malformed, or doesn&apos;t match any tablet,
        every protected endpoint returns <code>401</code>. If the secret is valid but an
        administrator has since deactivated that specific tablet, you get <code>403</code> instead
        — your app should show a clear &quot;this tablet has been deactivated, contact your
        administrator&quot; message for that case rather than treating it like a generic error.
      </p>
    </DocSection>
  );
}
