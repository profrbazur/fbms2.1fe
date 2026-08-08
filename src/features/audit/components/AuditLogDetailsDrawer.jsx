import Drawer from '../../../components/ui/Drawer.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import InlineLoader from '../../../components/common/InlineLoader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import { useAuditLogDetail } from '../hooks/useAuditLogDetail.js';
import { actionLabel, entityTypeLabel } from '../constants/index.js';
import { formatDateTime } from '../utils/formatters.js';

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</p>
      <p className="text-sm text-on-surface">{value ?? '—'}</p>
    </div>
  );
}

function formatMetadataValue(value) {
  if (value === null || value === undefined) return '—';
  if (Array.isArray(value)) return value.length > 0 ? value.join(', ') : '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/**
 * Structured, readable metadata rendering rather than a raw JSON blob —
 * every metadata object this phase's write hooks produce is small and
 * flat (e.g. `{ changedFields: [...] }`, `{ note: '...' }`), so a plain
 * key/value list is clearer than a JSON viewer.
 */
function MetadataViewer({ metadata }) {
  const entries = metadata ? Object.entries(metadata) : [];

  if (entries.length === 0) {
    return <p className="text-sm text-on-surface-variant">No additional details recorded.</p>;
  }

  return (
    <dl className="space-y-2">
      {entries.map(([key, value]) => (
        <div key={key} className="grid grid-cols-3 gap-2 text-sm">
          <dt className="col-span-1 font-medium text-on-surface-variant">{key}</dt>
          <dd className="col-span-2 text-on-surface">{formatMetadataValue(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Read-only detail view for one audit log entry — no edit controls
 * anywhere (audit logs are immutable, see docs/DECISIONS.md). Fetches
 * its own data on open via useAuditLogDetail, matching
 * FeedbackDetailsDrawer's identical "open by id" pattern.
 */
function AuditLogDetailsDrawer({ auditLogId, onClose, departmentById }) {
  const { auditLog, isLoading, error } = useAuditLogDetail(auditLogId);

  const department = auditLog?.departmentId ? departmentById[auditLog.departmentId] : null;

  return (
    <Drawer
      open={Boolean(auditLogId)}
      onClose={onClose}
      title={auditLog ? actionLabel(auditLog.action) : 'Audit Log Details'}
      description="Read-only — audit log entries cannot be edited or deleted."
    >
      {isLoading && (
        <div className="flex justify-center py-12">
          <InlineLoader label="Loading audit log details…" />
        </div>
      )}

      {!isLoading && error && <ErrorState description="Unable to load this audit log entry." />}

      {!isLoading && !error && auditLog && (
        <div className="space-y-6">
          <section className="grid grid-cols-2 gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <InfoRow label="Timestamp" value={formatDateTime(auditLog.createdAt)} />
            <InfoRow
              label="Outcome"
              value={
                <Badge variant={auditLog.outcome === 'success' ? 'success' : 'danger'}>
                  {auditLog.outcome}
                </Badge>
              }
            />
            <InfoRow label="Actor" value={auditLog.actorDisplayName || 'System'} />
            <InfoRow label="Actor Email" value={auditLog.actorEmail || '—'} />
            <InfoRow label="Actor Role" value={auditLog.actorRole || '—'} />
            <InfoRow label="Department" value={department?.name ?? (auditLog.departmentId ? 'Unknown department' : '—')} />
            <InfoRow label="Action" value={actionLabel(auditLog.action)} />
            <InfoRow label="Module" value={entityTypeLabel(auditLog.entityType)} />
            <InfoRow label="Affected Resource" value={auditLog.entityLabel || '—'} />
            <InfoRow label="IP Address" value={auditLog.ipAddress || '—'} />
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-on-surface">Details</h3>
            <MetadataViewer metadata={auditLog.metadata} />
          </section>
        </div>
      )}
    </Drawer>
  );
}

export default AuditLogDetailsDrawer;
