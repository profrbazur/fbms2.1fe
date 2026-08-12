import StatCard from '../../../components/ui/StatCard.jsx';
import { formatAverageRating } from '../../reports/utils/formatters.js';

function formatPercentageChange(value) {
  if (value == null) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value}%`;
}

function formatRatingDelta(value) {
  if (value == null) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}`;
}

/**
 * V2.9 — "period-over-period comparisons" (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md). Compares the current 7/30-day rolling
 * window against the one immediately before it, the same window
 * Satisfaction KPI's own trend already uses — percentageChange/
 * ratingDelta are `null` (not a guess) whenever the previous window has
 * no comparable data.
 */
function PeriodComparisonCard({ periodComparison, isLoading = false }) {
  const { current, previous, percentageChange, ratingDelta } = periodComparison ?? {};

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <StatCard icon="forum" label="This Period" value={current?.feedbackCount ?? 0} isLoading={isLoading} />
      <StatCard icon="history" label="Previous Period" value={previous?.feedbackCount ?? 0} isLoading={isLoading} />
      <StatCard icon="percent" label="Volume Change" value={formatPercentageChange(percentageChange)} isLoading={isLoading} />
      <StatCard icon="star" label="Rating Change" value={formatRatingDelta(ratingDelta)} tone="text-tertiary" isLoading={isLoading} />
      <StatCard icon="star_outline" label="This Period Avg. Rating" value={formatAverageRating(current?.averageRating)} isLoading={isLoading} />
      <StatCard icon="history_edu" label="Previous Period Avg. Rating" value={formatAverageRating(previous?.averageRating)} isLoading={isLoading} />
    </div>
  );
}

export default PeriodComparisonCard;
