import Card from '../../../components/ui/Card.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import { API_DOCS_URL, OPENAPI_SPEC_URL } from '../utils/resolveApiDocsUrl.js';

/**
 * V2.1 — links out to the backend's own Swagger UI rather than embedding
 * it inside this React app (ADR-053): Swagger UI is a large, independent,
 * server-rendered application, and duplicating it in React would gain
 * nothing while doubling the maintenance surface. This page remains the
 * beginner-facing teaching reference; the API Explorer is the technical
 * reference for developers who already understand the mobile workflow
 * described below and want the exact request/response schema for every
 * endpoint, including the Admin Web `/api/v1/*` surface this page does
 * not otherwise cover.
 */
function ApiExplorerCard() {
  return (
    <Card className="mb-8 border border-outline-variant p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
            <Icon name="api" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-on-surface">API Explorer (Swagger)</h2>
            <p className="mt-1 max-w-2xl text-sm text-on-surface-variant">
              The full technical API reference — every <code>/api/v1/*</code> endpoint (Admin Web
              and V1 Mobile) plus the <code>/api/v2/mobile/*</code> Staff PIN kiosk contract,
              request/response schemas, authentication requirements, and an interactive tester.
              This page below stays the beginner-friendly workflow guide; use the API Explorer once
              you know what you&apos;re building and need the exact contract.
            </p>
            <p className="mt-1 max-w-2xl text-xs text-on-surface-variant/80">
              The interactive &quot;Try it out&quot; executor is disabled by default outside local
              development (V2.11) — it still lists every endpoint and schema either way, just
              without live execution against real data.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-stretch gap-2">
          <a
            href={API_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container"
          >
            <Icon name="open_in_new" />
            Open API Explorer
          </a>
          <a
            href={OPENAPI_SPEC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-outline-variant bg-transparent px-4 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
          >
            openapi.json
          </a>
        </div>
      </div>
    </Card>
  );
}

export default ApiExplorerCard;
