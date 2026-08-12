import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { CHART_COLORS } from '../../reports/constants/index.js';

function formatHourLabel(hour) {
  if (hour === 0) return '12am';
  if (hour === 12) return '12pm';
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

/**
 * V2.9 — "peak hours / busiest days" (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md). Both series are already zero-filled
 * server-side (analyticsService.getPeakHours), the same continuous-series
 * convention every other chart in this app already relies on.
 */
function PeakHoursChart({ peakHours }) {
  const { byHour = [], busiestHour, busiestDayOfWeek } = peakHours ?? {};
  const hasActivity = byHour.some((entry) => entry.count > 0);

  if (!hasActivity) {
    return <EmptyState icon="schedule" title="No feedback yet in this range" description="Peak hours will appear once feedback is submitted." />;
  }

  const hourData = byHour.map((entry) => ({ ...entry, label: formatHourLabel(entry.hour) }));

  return (
    <div>
      {(busiestHour !== null || busiestDayOfWeek !== null) && (
        <p className="mb-3 text-sm text-on-surface-variant">
          Busiest hour: <span className="font-medium text-on-surface">{busiestHour !== null ? formatHourLabel(busiestHour) : '—'}</span>
          {' · '}
          Busiest day: <span className="font-medium text-on-surface">{busiestDayOfWeek ?? '—'}</span>
        </p>
      )}
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={hourData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.outlineVariant} />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={2} stroke={CHART_COLORS.secondary} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke={CHART_COLORS.secondary} />
            <Tooltip formatter={(value) => [value, 'Feedback']} />
            <Bar dataKey="count" name="Feedback" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default PeakHoursChart;
