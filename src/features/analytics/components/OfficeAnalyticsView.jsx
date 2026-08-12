import { useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Select from '../../../components/ui/Select.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import { useAdvancedAnalytics } from '../hooks/useAdvancedAnalytics.js';
import { TREND_DAY_OPTIONS } from '../../reports/constants/index.js';
import ServiceQualitySummaryCards from '../../reports/components/ServiceQualitySummaryCards.jsx';
import ServiceTypeBreakdownTable from '../../reports/components/ServiceTypeBreakdownTable.jsx';
import RespondentTypeBreakdownTable from '../../reports/components/RespondentTypeBreakdownTable.jsx';
import FeedbackByLocationTable from '../../reports/components/FeedbackByLocationTable.jsx';
import FeedbackTrendChart from '../../reports/components/FeedbackTrendChart.jsx';
import BuildingPerformanceTable from './BuildingPerformanceTable.jsx';
import StaffPerformanceTable from './StaffPerformanceTable.jsx';
import RecentCommentsList from './RecentCommentsList.jsx';
import LowRatingPatternsCard from './LowRatingPatternsCard.jsx';
import InsightsList from './InsightsList.jsx';

const CHART_HEIGHT_PX = 260;

function ChartSkeleton() {
  return <div className="animate-pulse rounded-lg bg-surface-container-high" style={{ height: CHART_HEIGHT_PX }} />;
}

/**
 * V2.9 — Department/Office Head operational view (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md, frontend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS_UI.md). Always pinned server-side to this
 * Head's own Office — no department filter exists here (mirrors
 * OperationalDashboard's own "no departmentId control for a scoped role"
 * convention, since the query param is a no-op for this role anyway).
 */
function OfficeAnalyticsView() {
  const [trendDays, setTrendDays] = useState(7);
  const { data, insights, isLoading, error, reload } = useAdvancedAnalytics({ trendDays });

  return (
    <div>
      <PageTitle
        title="Advanced Analytics"
        description={data.departmentName ? `Operational analytics for ${data.departmentName}. Read-only.` : 'Operational analytics for your Office. Read-only.'}
      />

      {error ? (
        <Card className="p-6">
          <ErrorState description="Unable to load analytics." onRetry={reload} />
        </Card>
      ) : (
        <>
          <Card className="mb-6 p-6">
            <SectionHeader title="Insights" description="Deterministic, data-driven observations. No ML." />
            <InsightsList insights={insights} />
          </Card>

          <Card className="mb-6 p-6">
            <SectionHeader title="Service Quality" description="Courtesy, Clarity, and Waiting Time averages for your Office." />
            <ServiceQualitySummaryCards serviceQuality={data.serviceQuality} isLoading={isLoading} />
          </Card>

          <Card className="mb-6 p-6">
            <SectionHeader
              title="Feedback Trend"
              description="Sessions submitted per day."
              actions={
                <Select aria-label="Trend range" value={trendDays} onChange={(e) => setTrendDays(Number(e.target.value))} className="w-40">
                  {TREND_DAY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              }
            />
            {isLoading ? <ChartSkeleton /> : <FeedbackTrendChart data={data.trend ?? []} />}
          </Card>

          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="overflow-hidden">
              <div className="p-6 pb-0">
                <SectionHeader title="Building Comparison" description="Feedback attributed to a staff service session, by Building." />
              </div>
              <div className="px-0 pb-6">
                {isLoading ? <SkeletonTable rows={2} columns={3} /> : <BuildingPerformanceTable buildingPerformance={data.buildingComparison} />}
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="p-6 pb-0">
                <SectionHeader title="Window Comparison" description="Feedback volume and average rating, by Service Window (Location)." />
              </div>
              <div className="px-0 pb-6">
                {isLoading ? <SkeletonTable rows={2} columns={4} /> : <FeedbackByLocationTable data={data.windowComparison ?? []} />}
              </div>
            </Card>
          </div>

          <Card className="mb-6 overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader title="Staff Performance" description="Feedback attributed to each staff member's service sessions." />
            </div>
            <div className="px-0 pb-6">
              {isLoading ? (
                <SkeletonTable rows={3} columns={6} />
              ) : (
                <StaffPerformanceTable staffPerformance={data.staffPerformance} staffServiceQuality={data.staffServiceQuality} />
              )}
            </div>
          </Card>

          <Card className="mb-6 overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader title="Service Type Performance" description="Volume, rating, and quality categories by Service Type." />
            </div>
            <div className="px-0 pb-6">
              {isLoading ? (
                <SkeletonTable rows={3} columns={7} />
              ) : (
                <ServiceTypeBreakdownTable
                  feedbackByServiceType={data.feedbackByServiceType}
                  serviceQualityByServiceType={data.serviceQualityByServiceType}
                />
              )}
            </div>
          </Card>

          <Card className="mb-6 overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader title="Respondent Segmentation" description="Volume, rating, and quality categories by Respondent Type." />
            </div>
            <div className="px-0 pb-6">
              {isLoading ? (
                <SkeletonTable rows={3} columns={7} />
              ) : (
                <RespondentTypeBreakdownTable
                  feedbackByRespondentType={data.feedbackByRespondentType}
                  serviceQualityByRespondentType={data.serviceQualityByRespondentType}
                />
              )}
            </div>
          </Card>

          <Card className="mb-6 p-6">
            <SectionHeader title="Low-Rating Patterns" description="Recurring low ratings only — a single isolated low rating is never singled out here." />
            <LowRatingPatternsCard lowRatingPatterns={data.lowRatingPatterns} isLoading={isLoading} />
          </Card>

          <Card className="p-6">
            <SectionHeader title="Recent Comments" description="Most recent open-ended feedback comments for your Office." />
            {isLoading ? <SkeletonTable rows={3} columns={1} /> : <RecentCommentsList comments={data.recentComments} />}
          </Card>
        </>
      )}
    </div>
  );
}

export default OfficeAnalyticsView;
