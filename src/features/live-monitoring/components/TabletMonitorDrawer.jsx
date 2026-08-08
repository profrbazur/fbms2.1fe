import Drawer from '../../../components/ui/Drawer.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import InlineLoader from '../../../components/common/InlineLoader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import { useTabletMonitorDetail } from '../hooks/useTabletMonitorDetail.js';
import { STATUS_BADGE_CONFIG } from '../constants/index.js';
import { formatDateTime } from '../utils/formatters.js';

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</p>
      <p className="text-sm text-on-surface">{value ?? '—'}</p>
    </div>
  );
}

/**
 * Read-only monitoring detail — no edit/deactivate/regenerate-token
 * controls here (those remain Tablets Management's responsibility; this
 * phase is "operational monitoring only"). Never renders
 * activationToken/deviceSecretHash — the API response never includes
 * either field in the first place (see docs/API_CONTRACT.md's Live
 * Monitoring section), so there is nothing here that could leak them.
 */
function TabletMonitorDrawer({ tabletId, onClose, locationById }) {
  const { tablet, department, isLoading, error } = useTabletMonitorDetail(tabletId);

  const location = tablet ? locationById[tablet.locationId] : null;
  const statusConfig = tablet ? STATUS_BADGE_CONFIG[tablet.status] : null;

  return (
    <Drawer
      open={Boolean(tabletId)}
      onClose={onClose}
      title={tablet ? tablet.deviceName : 'Tablet Details'}
      description={tablet ? tablet.deviceCode : undefined}
    >
      {isLoading && (
        <div className="flex justify-center py-12">
          <InlineLoader label="Loading tablet details…" />
        </div>
      )}

      {!isLoading && error && <ErrorState description="Unable to load this tablet's details." />}

      {!isLoading && !error && tablet && (
        <div className="space-y-6">
          <section className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Device Status
              </p>
              <div className="mt-1">
                <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <InfoRow label="Tablet Code" value={tablet.deviceCode} />
            <InfoRow label="Tablet Name" value={tablet.deviceName} />
            <InfoRow label="Department" value={department?.name ?? 'Unknown department'} />
            <InfoRow label="Location" value={location?.name ?? 'Unknown location'} />
            <InfoRow label="Assigned Survey" value={tablet.assignedSurvey?.title ?? 'None currently active'} />
            <InfoRow label="Application Version" value={tablet.appVersion || 'Not reported'} />
            <InfoRow label="Activation Date" value={formatDateTime(tablet.activationConsumedAt)} />
            <InfoRow label="Last Heartbeat" value={formatDateTime(tablet.lastSeen)} />
            <InfoRow label="Last Feedback Timestamp" value={formatDateTime(tablet.lastFeedbackAt)} />
            <InfoRow label="Total Feedback Count" value={tablet.feedbackCount} />
          </section>
        </div>
      )}
    </Drawer>
  );
}

export default TabletMonitorDrawer;
