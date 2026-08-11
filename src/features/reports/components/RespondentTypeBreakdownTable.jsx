import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../utils/formatters.js';

/**
 * V2.7 — Respondent Type breakdown (backend/docs/v2/
 * V2_7_RESPONDENT_TYPE.md's "volume by respondent type / average rating
 * by respondent type / quality categories by respondent type"
 * requirements), combined into one table by joining
 * `feedbackByRespondentType` (volume + overall average rating) with
 * `serviceQuality.byRespondentType` (Courtesy/Clarity/Waiting Time/
 * Overall) on `respondentType` — the same "one table, not two
 * near-duplicates" shape ServiceTypeBreakdownTable (V2.6) already
 * established. Not hidden for Department Head/Personnel — their own
 * department can still have several respondent types represented.
 */
function RespondentTypeBreakdownTable({ feedbackByRespondentType = [], serviceQualityByRespondentType = [] }) {
  if (feedbackByRespondentType.length === 0) {
    return (
      <EmptyState
        icon="group"
        title="No respondent type data yet"
        description="The respondent type breakdown will appear once feedback is submitted with an attributed respondent type."
      />
    );
  }

  const qualityByRespondentType = Object.fromEntries(
    serviceQualityByRespondentType.map((row) => [row.respondentType, row]),
  );

  const rows = feedbackByRespondentType.map((row) => ({
    ...row,
    ...qualityByRespondentType[row.respondentType],
  }));

  const columns = [
    { key: 'respondentTypeLabel', header: 'Respondent Type', render: (row) => row.respondentTypeLabel },
    { key: 'count', header: 'Volume', align: 'right', render: (row) => row.count },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
    { key: 'courtesy', header: 'Courtesy', align: 'right', render: (row) => formatAverageRating(row.courtesy) },
    { key: 'clarity', header: 'Clarity', align: 'right', render: (row) => formatAverageRating(row.clarity) },
    { key: 'waitingTime', header: 'Waiting Time', align: 'right', render: (row) => formatAverageRating(row.waitingTime) },
    { key: 'overall', header: 'Overall', align: 'right', render: (row) => formatAverageRating(row.overall) },
  ];

  return <Table columns={columns} rows={rows} rowKey="respondentType" />;
}

export default RespondentTypeBreakdownTable;
