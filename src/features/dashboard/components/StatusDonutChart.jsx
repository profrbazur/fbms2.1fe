import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import EmptyState from '../../../components/common/EmptyState.jsx';

/**
 * Shared shape for both the Tablet Status and Survey Status distribution
 * charts — same structure (a small enum's counts as a donut), different
 * data/labels/colors, so this one component is parameterized rather than
 * writing the same Recharts boilerplate twice (`components` list only
 * covers Cards/Charts/Badges/Tables/Drawer as shared *primitives*; this is
 * the equivalent consolidation one level up, inside this feature, for two
 * genuinely identical chart shapes).
 *
 * `segments`: { key, label, value, color }[]
 */
function StatusDonutChart({ segments, emptyIcon, emptyTitle }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  if (total === 0) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} />;
  }

  const chartData = segments.map((segment) => ({ name: segment.label, value: segment.value, color: segment.color }));

  return (
    <div style={{ width: '100%', height: 220 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value, name) => [value, name]} />
          <Legend verticalAlign="bottom" height={32} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default StatusDonutChart;
