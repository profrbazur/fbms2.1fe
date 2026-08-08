import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../utils/formatters.js';

/**
 * Only meaningful as a cross-department comparison — the page only
 * renders this table for Super Admin (see ReportsPage), matching
 * Dashboard's identical "Feedback by Department renders only for Super
 * Admin" precedent (a scoped role's own data is always a single trivial
 * row here).
 */
function FeedbackByDepartmentTable({ data }) {
  if (data.length === 0) {
    return <EmptyState icon="apartment" title="No feedback yet" description="Department totals will appear once feedback is submitted." />;
  }

  const columns = [
    { key: 'departmentName', header: 'Department', render: (row) => row.departmentName },
    { key: 'count', header: 'Feedback Count', align: 'right', render: (row) => row.count },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
  ];

  return <Table columns={columns} rows={data} rowKey="departmentId" />;
}

export default FeedbackByDepartmentTable;
