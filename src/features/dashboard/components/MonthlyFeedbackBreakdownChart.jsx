import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { CHART_COLORS } from '../constants/index.js';

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return MONTH_LABEL_FORMATTER.format(new Date(Date.UTC(year, month - 1, 1)));
}

/**
 * V2.1.1 (Issue 4) — system-wide (Super Admin) or department-scoped
 * feedback volume by month, from `GET /api/v1/dashboard/summary`'s new
 * additive `charts.feedbackByMonth` field. Spans from the earliest
 * in-scope session's month through the current month (backend-capped at
 * 12 months), zero-filled — the same gap-filling convention
 * FeedbackTrendChart already applies daily, one bucket size up.
 */
function MonthlyFeedbackBreakdownChart({ data }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon="calendar_month"
        title="No feedback yet"
        description="Monthly feedback volume will appear once sessions are submitted."
      />
    );
  }

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.outlineVariant} />
          <XAxis
            dataKey="month"
            tickFormatter={formatMonthLabel}
            tick={{ fontSize: 12 }}
            stroke={CHART_COLORS.secondary}
          />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
          <Tooltip labelFormatter={formatMonthLabel} formatter={(value) => [value, 'Feedback']} />
          <Bar dataKey="count" name="Feedback" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default MonthlyFeedbackBreakdownChart;
