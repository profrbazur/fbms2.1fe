import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../../reports/utils/formatters.js';

/**
 * V2.9 — Department Head "staff performance" (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md), the same "join count+rating with quality
 * categories on id" pattern ServiceTypeBreakdownTable/
 * RespondentTypeBreakdownTable already established. A staff member with
 * no categorized rating answers still appears (count/averageRating are
 * always available whenever any rating answer exists), just with `—` for
 * the three quality dimensions.
 */
function StaffPerformanceTable({ staffPerformance = [], staffServiceQuality = [] }) {
  if (staffPerformance.length === 0) {
    return (
      <EmptyState
        icon="badge"
        title="No staff performance data yet"
        description="Staff performance will appear once feedback is collected during an attributed staff service session."
      />
    );
  }

  const qualityByPersonnelId = Object.fromEntries(staffServiceQuality.map((row) => [row.personnelId, row]));

  const rows = staffPerformance.map((row) => ({
    ...row,
    ...qualityByPersonnelId[row.personnelId],
  }));

  const columns = [
    { key: 'personnelName', header: 'Staff Member', render: (row) => row.personnelName },
    { key: 'count', header: 'Feedback Count', align: 'right', render: (row) => row.count },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
    { key: 'courtesy', header: 'Courtesy', align: 'right', render: (row) => formatAverageRating(row.courtesy) },
    { key: 'clarity', header: 'Clarity', align: 'right', render: (row) => formatAverageRating(row.clarity) },
    { key: 'waitingTime', header: 'Waiting Time', align: 'right', render: (row) => formatAverageRating(row.waitingTime) },
  ];

  return <Table columns={columns} rows={rows} rowKey="personnelId" />;
}

export default StaffPerformanceTable;
