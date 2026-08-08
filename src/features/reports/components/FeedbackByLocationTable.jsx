import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../utils/formatters.js';

function FeedbackByLocationTable({ data }) {
  if (data.length === 0) {
    return <EmptyState icon="location_on" title="No feedback yet" description="Location totals will appear once feedback is submitted." />;
  }

  const columns = [
    { key: 'locationName', header: 'Location', render: (row) => row.locationName },
    { key: 'departmentName', header: 'Department', render: (row) => row.departmentName },
    { key: 'count', header: 'Feedback Count', align: 'right', render: (row) => row.count },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
  ];

  return <Table columns={columns} rows={data} rowKey="locationId" />;
}

export default FeedbackByLocationTable;
