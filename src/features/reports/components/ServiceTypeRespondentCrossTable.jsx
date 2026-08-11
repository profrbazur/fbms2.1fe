import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../utils/formatters.js';

/**
 * V2.7 — the Service Type × Respondent Type cross-tab (backend/docs/v2/
 * V2_7_RESPONDENT_TYPE.md's "service type × respondent type" analytics
 * requirement). Volume + average rating only — no Courtesy/Clarity/
 * Waiting Time breakdown at this cross-section (not asked for by the
 * planning doc, and a third dimension of categories on top of two
 * grouping dimensions would be unreadable in one flat table). Only
 * sessions carrying both a serviceTypeId and a respondentType snapshot
 * contribute a row.
 */
function ServiceTypeRespondentCrossTable({ data = [] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon="grid_view"
        title="No combined data yet"
        description="This table will appear once feedback is submitted with both an attributed service type and respondent type."
      />
    );
  }

  const columns = [
    { key: 'serviceTypeName', header: 'Service Type', render: (row) => row.serviceTypeName },
    { key: 'respondentTypeLabel', header: 'Respondent Type', render: (row) => row.respondentTypeLabel },
    { key: 'count', header: 'Volume', align: 'right', render: (row) => row.count },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
  ];

  // Table.jsx's rowKey is a plain `row[rowKey]` field lookup (not a
  // function) — neither serviceTypeId nor respondentType is unique alone
  // at this cross-section, so a composite key is precomputed onto each
  // row first.
  const rows = data.map((row) => ({ ...row, _rowKey: `${row.serviceTypeId}:${row.respondentType}` }));

  return <Table columns={columns} rows={rows} rowKey="_rowKey" />;
}

export default ServiceTypeRespondentCrossTable;
