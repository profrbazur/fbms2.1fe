import StatCard from '../../../components/ui/StatCard.jsx';
import { formatAverageRating } from '../utils/formatters.js';

/**
 * V2.5 — the three standardized management dimensions plus their
 * derived Overall (backend/docs/v2/V2_5_SERVICE_QUALITY.md). Values are
 * presented as plain measured numbers, deliberately with no color-coded
 * "good/bad" semantics or invented thresholds — KPI targets are a later
 * phase (V2.8); this reads the exact same `report.serviceQuality` shape
 * both ReportsPage and SeniorLeadershipDashboard already fetch via
 * `useFeedbackSummaryReport`, so there is nothing here to load
 * independently.
 */
function ServiceQualitySummaryCards({ serviceQuality = {}, isLoading = false }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <StatCard icon="sentiment_satisfied" label="Courtesy" value={formatAverageRating(serviceQuality.courtesy)} isLoading={isLoading} />
      <StatCard icon="lightbulb" label="Clarity" value={formatAverageRating(serviceQuality.clarity)} isLoading={isLoading} />
      <StatCard icon="hourglass_top" label="Waiting Time" value={formatAverageRating(serviceQuality.waitingTime)} isLoading={isLoading} />
      <StatCard icon="insights" label="Overall" value={formatAverageRating(serviceQuality.overall)} tone="text-tertiary" isLoading={isLoading} />
    </div>
  );
}

export default ServiceQualitySummaryCards;
