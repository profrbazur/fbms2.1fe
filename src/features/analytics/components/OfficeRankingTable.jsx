import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../../reports/utils/formatters.js';

/**
 * V2.9 — institution-wide Office ranking by average rating (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md's "Office ranking"). `rank` is precomputed
 * server-side (advancedAnalyticsService.buildOfficeRanking), not derived
 * here — same reasoning SeniorLeadershipDashboard's own ranking table
 * already documents (Table's render callback receives no row index).
 */
function OfficeRankingTable({ officeRanking = [] }) {
  if (officeRanking.length === 0) {
    return <EmptyState icon="leaderboard" title="No feedback yet" description="The Office ranking will appear once feedback is submitted." />;
  }

  const columns = [
    { key: 'rank', header: '#' },
    { key: 'departmentName', header: 'Department / Office' },
    { key: 'count', header: 'Feedback Volume', align: 'right' },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
  ];

  return <Table columns={columns} rows={officeRanking} rowKey="departmentId" />;
}

export default OfficeRankingTable;
