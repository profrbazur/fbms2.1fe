import Card from '../../../components/ui/Card.jsx';
import StatCard from '../../../components/ui/StatCard.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import { formatAverageRating } from '../utils/formatters.js';

const STATUS_LABEL = {
  above_target: 'Above Target',
  below_target: 'Below Target',
  on_target: 'On Target',
  no_data: 'No Data',
};

const STATUS_VARIANT = {
  above_target: 'success',
  below_target: 'danger',
  on_target: 'info',
  no_data: 'neutral',
};

const TREND_ICON = { up: 'trending_up', down: 'trending_down', flat: 'trending_flat' };

function formatVariance(variance) {
  if (variance == null) return '—';
  const sign = variance > 0 ? '+' : '';
  return `${sign}${variance.toFixed(2)}`;
}

/**
 * V2.8 — Satisfaction KPI Targets (backend/docs/v2/V2_8_KPI_TARGETS.md,
 * frontend/docs/v2/V2_8_KPI_UI.md): Actual vs Target vs Variance vs
 * Above/Below/On Target status, on the same 1-5 rating scale as
 * averageRating — not a percentage. Reused by both Dashboard
 * (OperationalDashboard/SeniorLeadershipDashboard) and Reports' Overview
 * tab, matching the existing ServiceQualitySummaryCards cross-feature
 * reuse pattern (SeniorLeadershipDashboard already imports that component
 * from this same folder). "trend" is a plain up/down/flat comparison
 * against the immediately preceding period, never shown when the
 * comparison isn't well-defined (null direction).
 */
function SatisfactionKpiCards({ satisfactionKpi = {}, isLoading = false }) {
  const { target, actual, variance, status, trend } = satisfactionKpi;
  const trendIcon = trend?.direction ? TREND_ICON[trend.direction] : null;

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <StatCard icon="star" label="Actual" value={formatAverageRating(actual)} tone="text-tertiary" isLoading={isLoading} />
      <StatCard icon="flag" label="Target" value={formatAverageRating(target)} isLoading={isLoading} />
      <StatCard icon="insights" label="Variance" value={formatVariance(variance)} isLoading={isLoading} />
      <Card className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Status</p>
        <div className="mt-2 flex items-center gap-2">
          {isLoading ? (
            <span className="text-2xl font-bold text-on-surface">—</span>
          ) : (
            <>
              <Badge variant={STATUS_VARIANT[status] ?? 'neutral'}>{STATUS_LABEL[status] ?? 'No Data'}</Badge>
              {trendIcon && (
                <span
                  className="material-symbols-outlined text-lg text-on-surface-variant"
                  aria-label={`Trending ${trend.direction}`}
                  title={`Trending ${trend.direction}`}
                >
                  {trendIcon}
                </span>
              )}
            </>
          )}
        </div>
      </Card>
    </div>
  );
}

export default SatisfactionKpiCards;
