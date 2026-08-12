import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import StatCard from '../../../components/ui/StatCard.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import { useAdvancedAnalytics } from '../hooks/useAdvancedAnalytics.js';
import { formatAverageRating } from '../../reports/utils/formatters.js';
import ServiceQualitySummaryCards from '../../reports/components/ServiceQualitySummaryCards.jsx';
import FeedbackTrendChart from '../../reports/components/FeedbackTrendChart.jsx';
import RecentCommentsList from './RecentCommentsList.jsx';
import InsightsList from './InsightsList.jsx';

const CHART_HEIGHT_PX = 260;

function ChartSkeleton() {
  return <div className="animate-pulse rounded-lg bg-surface-container-high" style={{ height: CHART_HEIGHT_PX }} />;
}

/**
 * V2.9 — Personnel ("Employee") personal view (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md, frontend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS_UI.md). Resolved server-side via the Personnel
 * record linked to the logged-in User — `hasAttributionData: false` means
 * this account has no linked Personnel record at all (never that they
 * simply have zero feedback yet, which is a separate, valid empty state
 * handled below).
 */
function PersonalAnalyticsView() {
  const { data, insights, isLoading, error, reload } = useAdvancedAnalytics();

  return (
    <div>
      <PageTitle title="My Analytics" description="Your own feedback performance. Read-only." />

      {error ? (
        <Card className="p-6">
          <ErrorState description="Unable to load analytics." onRetry={reload} />
        </Card>
      ) : !isLoading && !data.hasAttributionData ? (
        <Card className="p-6">
          <EmptyState
            icon="badge"
            title="No linked staff record"
            description="Your account is not linked to a Personnel record, so personal analytics aren't available yet. Contact your administrator if this is unexpected."
          />
        </Card>
      ) : (
        <>
          <Card className="mb-6 p-6">
            <SectionHeader title="Insights" description="Deterministic, data-driven observations. No ML." />
            <InsightsList insights={insights} />
          </Card>

          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard icon="star" label="My Score" value={formatAverageRating(data.averageRating)} tone="text-tertiary" isLoading={isLoading} />
            <StatCard icon="forum" label="Feedback Count" value={data.feedbackCount ?? 0} isLoading={isLoading} />
          </div>

          <Card className="mb-6 p-6">
            <SectionHeader title="Service Quality" description="Courtesy, Clarity, and Waiting Time averages for feedback attributed to you." />
            <ServiceQualitySummaryCards serviceQuality={data.serviceQuality} isLoading={isLoading} />
          </Card>

          <Card className="mb-6 p-6">
            <SectionHeader title="Recent Feedback Trend" description="Sessions attributed to you, per day." />
            {isLoading ? <ChartSkeleton /> : <FeedbackTrendChart data={data.recentTrend ?? []} />}
          </Card>

          <Card className="p-6">
            <SectionHeader title="My Comments" description="Recent open-ended feedback comments attributed to you." />
            {isLoading ? <SkeletonTable rows={3} columns={1} /> : <RecentCommentsList comments={data.recentComments} />}
          </Card>
        </>
      )}
    </div>
  );
}

export default PersonalAnalyticsView;
