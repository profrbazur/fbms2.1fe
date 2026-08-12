import StatCard from '../../../components/ui/StatCard.jsx';
import Table from '../../../components/ui/Table.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';

/**
 * V2.9 — "low-rating patterns" (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md). `byLocation` only ever lists a Location
 * once it has accumulated 2+ low ratings (server-side convention,
 * advancedAnalyticsService.js) — a single isolated low rating never
 * singles out a Service Window here, matching the roadmap's standing
 * "avoid punitive alerts based on one anonymous low rating" principle
 * (V2.10 planning doc).
 */
function LowRatingPatternsCard({ lowRatingPatterns, isLoading = false }) {
  const { lowRatingCount = 0, totalRatingCount = 0, lowRatingPercentage = 0, byLocation = [] } = lowRatingPatterns ?? {};

  const columns = [
    { key: 'locationName', header: 'Location' },
    { key: 'lowRatingCount', header: 'Low Ratings (≤2)', align: 'right' },
  ];

  return (
    <div>
      <div className="mb-4 grid grid-cols-3 gap-4">
        <StatCard icon="thumb_down" label="Low Ratings" value={lowRatingCount} isLoading={isLoading} />
        <StatCard icon="star" label="Total Ratings" value={totalRatingCount} isLoading={isLoading} />
        <StatCard icon="percent" label="Low Rating %" value={`${lowRatingPercentage}%`} isLoading={isLoading} />
      </div>
      {byLocation.length === 0 ? (
        <EmptyState icon="check_circle" title="No recurring low-rating pattern" description="A Location appears here only once it has accumulated multiple low ratings." />
      ) : (
        <Table columns={columns} rows={byLocation} rowKey="locationId" />
      )}
    </div>
  );
}

export default LowRatingPatternsCard;
