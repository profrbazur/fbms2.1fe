import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatDateTime } from '../utils/formatters.js';

/**
 * Reporting, not operational monitoring — deliberately does not show
 * online/offline/inactive status (that's Live Monitoring's job); only the
 * contribution totals this phase's scope actually asks for. Never
 * receives `activationToken`/`deviceSecretHash` — reportsService.js's
 * Tablet query only selects `_id deviceName departmentId locationId`.
 */
function TabletContributionTable({ data }) {
  if (data.length === 0) {
    return <EmptyState icon="tablet_android" title="No tablets yet" description="Tablets will appear here once registered." />;
  }

  const columns = [
    { key: 'deviceName', header: 'Tablet', render: (row) => row.deviceName },
    { key: 'departmentName', header: 'Department', render: (row) => row.departmentName },
    { key: 'locationName', header: 'Location', render: (row) => row.locationName },
    { key: 'feedbackCount', header: 'Feedback Count', align: 'right', render: (row) => row.feedbackCount },
    { key: 'lastFeedbackAt', header: 'Last Feedback', render: (row) => formatDateTime(row.lastFeedbackAt) },
  ];

  return <Table columns={columns} rows={data} rowKey="tabletId" />;
}

export default TabletContributionTable;
