import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { CHART_COLORS } from '../constants/index.js';

function formatShortDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Same shape as features/dashboard's FeedbackTrendChart — gaps are
 * already zero-filled server-side (analyticsService.getFeedbackTrend), so
 * the line never silently skips a day with no submissions. Window is
 * either the last 7/30 days or, when a custom dateFrom/dateTo filter is
 * active, exactly that range (see ReportsPage).
 */
function FeedbackTrendChart({ data }) {
  const hasAnyActivity = data.some((point) => point.count > 0);

  if (!hasAnyActivity) {
    return (
      <EmptyState
        icon="show_chart"
        title="No feedback yet in this range"
        description="The trend will appear once feedback is submitted."
      />
    );
  }

  const chartData = data.map((point) => ({ ...point, label: formatShortDate(point.date) }));

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.outlineVariant} />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
          <Tooltip formatter={(value) => [value, 'Feedback']} labelFormatter={(label) => label} />
          <Line type="monotone" dataKey="count" name="Feedback" stroke={CHART_COLORS.primary} strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default FeedbackTrendChart;
