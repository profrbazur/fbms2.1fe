import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { CHART_COLORS } from '../constants/index.js';

/**
 * Counts/percentages for each of the five `rating`-type answer values —
 * only ever built from `rating` questions server-side
 * (analyticsService.getRatingDistribution), never inferred from
 * yes/no or text answers.
 */
function RatingDistributionChart({ data }) {
  const total = data.reduce((sum, bucket) => sum + bucket.count, 0);

  if (total === 0) {
    return (
      <EmptyState
        icon="star"
        title="No rating answers yet"
        description="The rating distribution will appear once feedback with a rating question is submitted."
      />
    );
  }

  const chartData = data.map((bucket) => ({ ...bucket, label: `${bucket.rating} Star${bucket.rating === 1 ? '' : 's'}` }));

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={chartData} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.outlineVariant} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
          <YAxis type="category" dataKey="label" width={64} tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
          <Tooltip formatter={(value, name, props) => [`${value} (${props.payload.percentage}%)`, 'Responses']} />
          <Bar dataKey="count" name="Responses" fill={CHART_COLORS.tertiary} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RatingDistributionChart;
