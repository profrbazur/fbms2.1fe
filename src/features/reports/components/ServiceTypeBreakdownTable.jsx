import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../utils/formatters.js';

/**
 * V2.6 — Service / Transaction Type breakdown (backend/docs/v2/
 * V2_6_SERVICE_TYPES.md's "volume by service type / average satisfaction
 * by service type / quality dimensions by service type" requirements),
 * combined into one table by joining `feedbackByServiceType` (volume +
 * overall average rating) with `serviceQuality.byServiceType`
 * (Courtesy/Clarity/Waiting Time/Overall) on `serviceTypeId` — a single
 * table rather than two near-duplicate ones. Unlike the Office x Category
 * heatmap (V2.5), this is meaningful even for a department-scoped
 * caller (their own department can still have several service types), so
 * — unlike that heatmap — it is not hidden for Department Head/Personnel.
 * Deliberately a plain Table, not color-coded — every value is always
 * shown as text, and no KPI thresholds are invented here (V2.8).
 */
function ServiceTypeBreakdownTable({ feedbackByServiceType = [], serviceQualityByServiceType = [] }) {
  if (feedbackByServiceType.length === 0) {
    return (
      <EmptyState
        icon="category"
        title="No service type data yet"
        description="The service type breakdown will appear once feedback is submitted with an attributed service type."
      />
    );
  }

  const qualityByServiceTypeId = Object.fromEntries(
    serviceQualityByServiceType.map((row) => [row.serviceTypeId, row]),
  );

  const rows = feedbackByServiceType.map((row) => ({
    ...row,
    ...qualityByServiceTypeId[row.serviceTypeId],
  }));

  const columns = [
    { key: 'serviceTypeName', header: 'Service Type', render: (row) => row.serviceTypeName },
    { key: 'count', header: 'Volume', align: 'right', render: (row) => row.count },
    { key: 'averageRating', header: 'Average Rating', align: 'right', render: (row) => formatAverageRating(row.averageRating) },
    { key: 'courtesy', header: 'Courtesy', align: 'right', render: (row) => formatAverageRating(row.courtesy) },
    { key: 'clarity', header: 'Clarity', align: 'right', render: (row) => formatAverageRating(row.clarity) },
    { key: 'waitingTime', header: 'Waiting Time', align: 'right', render: (row) => formatAverageRating(row.waitingTime) },
    { key: 'overall', header: 'Overall', align: 'right', render: (row) => formatAverageRating(row.overall) },
  ];

  return <Table columns={columns} rows={rows} rowKey="serviceTypeId" />;
}

export default ServiceTypeBreakdownTable;
