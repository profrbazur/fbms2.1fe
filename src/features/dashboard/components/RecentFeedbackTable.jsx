import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';

function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

/**
 * Read-only — no "View Details"/actions column at all (this phase's "No
 * edit capability" instruction, kept literal rather than adding a
 * drill-down into Feedback's own already-built details drawer, which
 * would duplicate that module's entry point rather than summarize).
 * `surveyTitleById`/`departmentNameById` come from the same dashboard
 * summary response's `charts.feedbackBySurvey`/`feedbackByDepartment`
 * (already resolved server-side) — no extra reference-data request.
 */
function RecentFeedbackTable({ sessions, surveyTitleById, departmentNameById }) {
  if (sessions.length === 0) {
    return (
      <EmptyState
        icon="forum"
        title="No feedback yet"
        description="Recent feedback sessions will appear here once submitted."
      />
    );
  }

  const columns = [
    {
      key: 'referenceCode',
      header: 'Reference',
      render: (row) => <span className="font-mono text-xs font-bold text-primary">{row.referenceCode}</span>,
    },
    {
      key: 'survey',
      header: 'Survey',
      render: (row) => surveyTitleById[row.surveyId] ?? '—',
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => departmentNameById[row.departmentId] ?? '—',
    },
    {
      key: 'submittedAt',
      header: 'Submitted',
      render: (row) => formatDateTime(row.submittedAt),
    },
  ];

  return <Table columns={columns} rows={sessions} rowKey="_id" />;
}

export default RecentFeedbackTable;
