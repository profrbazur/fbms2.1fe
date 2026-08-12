import DocSection from '../components/DocSection.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

const ENDPOINTS = [
  { method: 'POST', path: '/activate', auth: 'None', purpose: 'Exchange an Activation Token for a permanent Device Secret (once).' },
  { method: 'POST', path: '/heartbeat', auth: 'Device', purpose: 'Report liveness + app/OS version.' },
  { method: 'GET', path: '/config', auth: 'Device', purpose: 'Fetch kiosk display/config settings.' },
  { method: 'GET', path: '/survey', auth: 'Device', purpose: 'Fetch the currently active survey + questions.' },
  { method: 'POST', path: '/feedback', auth: 'Device', purpose: 'Submit one completed feedback session.' },
  { method: 'POST', path: '/sync', auth: 'Device', purpose: 'Reserved placeholder — no-op in Version 1.' },
];

export function ApiEndpointsSection() {
  return (
    <DocSection id="api-endpoints" title="API Endpoints">
      <p>
        Every V1 endpoint your app will ever call, all under the base URL{' '}
        <code>https://&lt;host&gt;/api/v1/mobile</code>. This is the complete <strong>V1</strong>{' '}
        list — there is nothing else under this base URL. Full detail for each one is documented
        standalone in the repository at <code>docs/MOBILE_PROTOCOL.md</code>, which this page is
        kept consistent with.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-outline-variant">
              <th className="py-2 pr-4 font-semibold text-on-surface">Method</th>
              <th className="py-2 pr-4 font-semibold text-on-surface">Path</th>
              <th className="py-2 pr-4 font-semibold text-on-surface">Auth</th>
              <th className="py-2 font-semibold text-on-surface">Purpose</th>
            </tr>
          </thead>
          <tbody>
            {ENDPOINTS.map((endpoint) => (
              <tr key={endpoint.path} className="border-b border-outline-variant/60 last:border-0">
                <td className="py-2 pr-4 font-mono text-xs">{endpoint.method}</td>
                <td className="py-2 pr-4 font-mono text-xs">{endpoint.path}</td>
                <td className="py-2 pr-4">{endpoint.auth}</td>
                <td className="py-2">{endpoint.purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        API versioning is path-based (<code>/api/v1</code>) — a breaking change ships under a new
        version alongside a maintained v1, never as a silent in-place change. This has already
        happened once: <code>/api/v2/mobile/*</code> is a currently in-production kiosk protocol
        adding Staff PIN login, service sessions, and service/respondent-type attribution on top
        of the same device authentication described on this page. It is out of scope for this
        page (which documents V1 only) — see the Swagger &quot;Mobile API V2&quot; tag and{' '}
        <code>docs/MOBILE_API_HANDOFF.md</code> for its full contract. Non-breaking additions (a
        new optional response field, a new endpoint) don&apos;t require a version bump.
      </p>
    </DocSection>
  );
}

export function SampleRequestSection() {
  return (
    <DocSection id="sample-request" title="Sample Request">
      <p>Exactly as sent over the wire — activation, the first call your app ever makes:</p>
      <CodeBlock>{`POST /api/v1/mobile/activate HTTP/1.1
Host: 10.0.2.2:5000
Content-Type: application/json

{"activationToken":"TAB-8BC7LPV2"}`}</CodeBlock>
      <p>And a config fetch, once you have a Device Secret:</p>
      <CodeBlock>{`GET /api/v1/mobile/config HTTP/1.1
Host: 10.0.2.2:5000
Authorization: Device dvc_9f3a...redacted...`}</CodeBlock>
      <p className="text-xs text-on-surface-variant/80">
        (<code>10.0.2.2</code> is the special address the Android Emulator uses to reach your
        development machine&apos;s <code>localhost</code> — use your real machine&apos;s LAN IP or
        a deployed URL for a physical device.)
      </p>
    </DocSection>
  );
}

export function SampleResponseSection() {
  return (
    <DocSection id="sample-response" title="Sample Response">
      <p>The activation response from the request above:</p>
      <CodeBlock>{`{
  "success": true,
  "message": "Tablet activated successfully. Store this Device Secret securely — it will not be shown again.",
  "data": {
    "deviceSecret": "dvc_9f3a...redacted...",
    "tablet": { "deviceCode": "REG-TAB-01", "deviceName": "Registrar Main Counter Kiosk" }
  }
}`}</CodeBlock>
      <p>And a failed request — an already-used or nonexistent Activation Token:</p>
      <CodeBlock>{`{
  "success": false,
  "message": "Invalid or already-used activation token.",
  "errors": []
}`}</CodeBlock>
      <p>
        Notice both success and error responses share the same envelope shape (
        <code>success</code>/<code>message</code>/<code>data</code> or <code>errors</code>) — your
        app can always check <code>response.success</code> first before deciding how to parse the
        rest.
      </p>
    </DocSection>
  );
}
