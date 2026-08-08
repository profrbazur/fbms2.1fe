import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../utils/formatters.js';

/**
 * A Global survey answered from more than one department appears here
 * once per department it actually collected feedback in (the underlying
 * grouping is by department-scoped FeedbackSession, not by survey alone)
 * — for a Department Head/Personnel this table is already scoped to
 * their own department server-side, so it naturally shows only the
 * Global-survey slice they collected.
 */
function FeedbackBySurveyTable({ data }) {
  if (data.length === 0) {
    return <EmptyState icon="fact_check" title="No feedback yet" description="Survey totals will appear once feedback is submitted." />;
  }

  const columns = [
    { key: 'surveyTitle', header: 'Survey', render: (row) => row.surveyTitle },
    { key: 'count', header: 'Feedback Count', align: 'right', render: (row) => row.count },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
  ];

  return <Table columns={columns} rows={data} rowKey="surveyId" />;
}

export default FeedbackBySurveyTable;
