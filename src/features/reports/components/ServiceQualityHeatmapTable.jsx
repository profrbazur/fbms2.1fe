import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatAverageRating } from '../utils/formatters.js';

/**
 * The primary V2.5 heatmap: Office/Department x Service Quality
 * Category (backend/docs/v2/V2_5_SERVICE_QUALITY.md). Deliberately a
 * plain Table, not a colored grid — every value is always shown as
 * text, so the comparison is legible without relying on color alone,
 * and no red/green/"good"/"bad" semantics are invented here (KPI
 * thresholds are V2.8). Only meaningful as a cross-department
 * comparison — the caller only renders this for Super Admin/Senior
 * Leadership, matching FeedbackByDepartmentTable's identical,
 * already-established convention.
 */
function ServiceQualityHeatmapTable({ data = [] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon="grid_view"
        title="No service quality data yet"
        description="The Office x Category comparison will appear once categorized rating answers are collected."
      />
    );
  }

  const columns = [
    { key: 'departmentName', header: 'Department / Office', render: (row) => row.departmentName },
    { key: 'courtesy', header: 'Courtesy', align: 'right', render: (row) => formatAverageRating(row.courtesy) },
    { key: 'clarity', header: 'Clarity', align: 'right', render: (row) => formatAverageRating(row.clarity) },
    { key: 'waitingTime', header: 'Waiting Time', align: 'right', render: (row) => formatAverageRating(row.waitingTime) },
    { key: 'overall', header: 'Overall', align: 'right', render: (row) => formatAverageRating(row.overall) },
  ];

  return <Table columns={columns} rows={data} rowKey="departmentId" />;
}

export default ServiceQualityHeatmapTable;
