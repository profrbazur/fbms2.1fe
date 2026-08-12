import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../../reports/utils/formatters.js';

/**
 * V2.9 — Building performance (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md). Only Buildings with at least one
 * staff-attributed session appear — no zero-filled rows, matching
 * every other feedbackByX table's established convention.
 */
function BuildingPerformanceTable({ buildingPerformance = [] }) {
  if (buildingPerformance.length === 0) {
    return (
      <EmptyState
        icon="apartment"
        title="No building data yet"
        description="Building performance will appear once feedback is collected during an attributed staff service session."
      />
    );
  }

  const columns = [
    { key: 'buildingName', header: 'Building' },
    { key: 'count', header: 'Feedback Count', align: 'right' },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
  ];

  return <Table columns={columns} rows={buildingPerformance} rowKey="buildingId" />;
}

export default BuildingPerformanceTable;
