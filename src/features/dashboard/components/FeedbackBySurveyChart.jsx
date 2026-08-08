import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { CHART_COLORS } from '../constants/index.js';

function FeedbackBySurveyChart({ data }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon="fact_check"
        title="No feedback yet"
        description="Feedback by survey will appear once sessions are submitted."
      />
    );
  }

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.outlineVariant} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
          <YAxis
            type="category"
            dataKey="surveyTitle"
            width={160}
            tick={{ fontSize: 12 }}
            stroke={CHART_COLORS.secondary}
          />
          <Tooltip formatter={(value) => [value, 'Feedback']} />
          <Bar dataKey="count" name="Feedback" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default FeedbackBySurveyChart;
