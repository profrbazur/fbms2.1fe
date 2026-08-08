import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { CHART_COLORS } from '../constants/index.js';

/**
 * Only rendered for Super Admin (see DashboardPage) — a department-scoped
 * caller's own data always has exactly one slice here, which is a real
 * number but not a meaningful comparison chart; that single total is
 * already shown by the Total Feedback card instead of a one-bar chart.
 */
function FeedbackByDepartmentChart({ data }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon="apartment"
        title="No feedback yet"
        description="Feedback by department will appear once sessions are submitted."
      />
    );
  }

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.outlineVariant} />
          <XAxis dataKey="departmentName" tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
          <Tooltip formatter={(value) => [value, 'Feedback']} />
          <Bar dataKey="count" name="Feedback" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default FeedbackByDepartmentChart;
