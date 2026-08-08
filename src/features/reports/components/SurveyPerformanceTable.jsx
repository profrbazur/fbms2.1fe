import Table from '../../../components/ui/Table.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../utils/formatters.js';

/**
 * Every survey visible to the caller (Global + own department for a
 * scoped role — reportsService.js's listVisibleSurveysForReport), even
 * one with zero feedback so far — this is a Version 1 overview, not a
 * "performance score" (this phase explicitly forbids inventing one).
 */
function SurveyPerformanceTable({ data }) {
  if (data.length === 0) {
    return <EmptyState icon="fact_check" title="No surveys yet" description="Surveys will appear here once created." />;
  }

  const columns = [
    { key: 'title', header: 'Survey Title', render: (row) => row.title },
    { key: 'assignmentType', header: 'Assignment', render: (row) => row.assignmentType },
    { key: 'feedbackCount', header: 'Feedback Count', align: 'right', render: (row) => row.feedbackCount },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
    {
      key: 'isPublished',
      header: 'Status',
      render: (row) => <Badge variant={row.isPublished ? 'success' : 'neutral'}>{row.isPublished ? 'Published' : 'Draft'}</Badge>,
    },
  ];

  return <Table columns={columns} rows={data} rowKey="surveyId" />;
}

export default SurveyPerformanceTable;
