import { useMemo, useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Select from '../../../components/ui/Select.jsx';
import StatCard from '../../../components/ui/StatCard.jsx';
import Table from '../../../components/ui/Table.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import { useDashboardSummary } from '../hooks/useDashboardSummary.js';
import { useFeedbackSummaryReport } from '../../reports/hooks/useFeedbackSummaryReport.js';
import { useLiveMonitoringSummary } from '../../live-monitoring/hooks/useLiveMonitoringSummary.js';
import FeedbackTrendChart from './FeedbackTrendChart.jsx';
import FeedbackByDepartmentChart from './FeedbackByDepartmentChart.jsx';
import MonthlyFeedbackBreakdownChart from './MonthlyFeedbackBreakdownChart.jsx';
import StatusDonutChart from './StatusDonutChart.jsx';
import RecentFeedbackTable from './RecentFeedbackTable.jsx';
import RatingDistributionChart from '../../reports/components/RatingDistributionChart.jsx';
import ServiceQualitySummaryCards from '../../reports/components/ServiceQualitySummaryCards.jsx';
import SatisfactionKpiCards from '../../reports/components/SatisfactionKpiCards.jsx';
import ServiceQualityHeatmapTable from '../../reports/components/ServiceQualityHeatmapTable.jsx';
import { TREND_DAY_OPTIONS, TABLET_STATUS_CHART_COLORS } from '../constants/index.js';

const CHART_HEIGHT_PX = 260;

function ChartSkeleton() {
  return (
    <div
      className="animate-pulse rounded-lg bg-surface-container-high"
      style={{ height: CHART_HEIGHT_PX }}
    />
  );
}

/**
 * V2.2 — a distinct dashboard for the global, read-only Senior Leadership
 * role (backend/docs/v2/V2_2_SENIOR_LEADERSHIP.md,
 * frontend/docs/v2/V2_2_ROLE_DASHBOARDS.md), composed entirely from
 * existing components and endpoints rather than new ones:
 * `GET /dashboard/summary` (now institution-wide for this role — see
 * backend's `isGlobalReadRole`) for totals/trend/monthly/department
 * comparison/recent activity, Reports' `GET /reports/feedback-summary`
 * for Rating Distribution and (V2.5) the institution-wide Service
 * Quality summary/heatmap, and Live Monitoring's
 * `GET /live-monitoring/summary` for the tablet status snapshot. No
 * later-phase analytics (Buildings, KPI targets, staff performance) are
 * introduced here — those remain V2.8/V2.9. "Total Feedback"/"Feedback
 * Volume" is used throughout, never "Response Rate" (no
 * served-transaction count exists in this data model to compute a rate
 * against).
 */
function SeniorLeadershipDashboard() {
  const [trendDays, setTrendDays] = useState(7);
  const { cards, charts, recentFeedback, satisfactionKpi, isLoading, error, reload } = useDashboardSummary(trendDays);
  const { ratingDistribution, serviceQuality, isLoading: isRatingLoading } = useFeedbackSummaryReport({ trendDays });
  const { summary: liveSummary, isLoading: isLiveLoading } = useLiveMonitoringSummary();

  const surveyTitleById = useMemo(
    () => Object.fromEntries(charts.feedbackBySurvey.map((row) => [row.surveyId, row.surveyTitle])),
    [charts.feedbackBySurvey],
  );
  const departmentNameById = useMemo(
    () => Object.fromEntries(charts.feedbackByDepartment.map((row) => [row.departmentId, row.departmentName])),
    [charts.feedbackByDepartment],
  );

  const departmentRanking = useMemo(
    () =>
      [...charts.feedbackByDepartment]
        .sort((a, b) => b.count - a.count)
        // Table's `render(row)` callback receives only the row, not an
        // index (see components/ui/Table.jsx) — rank is precomputed onto
        // each row here rather than assumed from a render-callback arg
        // that doesn't exist (that gap previously rendered NaN).
        .map((row, index) => ({ ...row, rank: index + 1 })),
    [charts.feedbackByDepartment],
  );

  const tabletStatusSegments = [
    { key: 'online', label: 'Online', value: liveSummary.onlineCount, color: TABLET_STATUS_CHART_COLORS.online },
    { key: 'offline', label: 'Offline', value: liveSummary.offlineCount, color: TABLET_STATUS_CHART_COLORS.offline },
    { key: 'inactive', label: 'Inactive', value: liveSummary.inactiveCount, color: TABLET_STATUS_CHART_COLORS.inactive },
  ];

  const rankingColumns = [
    { key: 'rank', header: '#' },
    { key: 'departmentName', header: 'Department / Office' },
    { key: 'count', header: 'Feedback Volume', align: 'right' },
  ];

  return (
    <div>
      <PageTitle
        title="Senior Leadership Dashboard"
        description="Institution-wide executive overview. Read-only."
      />

      {error ? (
        <Card className="p-6">
          <ErrorState description="Unable to load the dashboard." onRetry={reload} />
        </Card>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            <StatCard icon="apartment" label="Departments / Offices" value={cards.departmentsCount} isLoading={isLoading} />
            <StatCard icon="forum" label="Total Feedback" value={cards.totalFeedback} isLoading={isLoading} />
            <StatCard
              icon="star"
              label="Institution-wide Average Satisfaction"
              value={cards.averageRating == null ? 'No data yet' : cards.averageRating.toFixed(1)}
              tone="text-tertiary"
              isLoading={isLoading}
            />
            <StatCard icon="today" label="Feedback Today" value={cards.feedbackToday} isLoading={isLoading} />
          </div>

          <Card className="mb-6 p-6">
            <SectionHeader title="Satisfaction KPI" description="Institution-wide actual satisfaction vs. the configured target." />
            <SatisfactionKpiCards satisfactionKpi={satisfactionKpi} isLoading={isLoading} />
          </Card>

          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-6">
              <SectionHeader
                title="Feedback Volume Trend"
                description="Sessions submitted per day, institution-wide."
                actions={
                  <Select
                    aria-label="Trend range"
                    value={trendDays}
                    onChange={(e) => setTrendDays(Number(e.target.value))}
                    className="w-40"
                  >
                    {TREND_DAY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                }
              />
              {isLoading ? <ChartSkeleton /> : <FeedbackTrendChart data={charts.feedbackTrend} />}
            </Card>

            <Card className="p-6">
              <SectionHeader title="Rating Distribution" description="Institution-wide rating answers for the selected period." />
              {isRatingLoading ? <ChartSkeleton /> : <RatingDistributionChart data={ratingDistribution} />}
            </Card>

            <Card className="p-6 lg:col-span-2">
              <SectionHeader title="Department / Office Comparison" description="System-wide feedback volume across every department." />
              {isLoading ? <ChartSkeleton /> : <FeedbackByDepartmentChart data={charts.feedbackByDepartment} />}
            </Card>

            <Card className="p-6">
              <SectionHeader title="Department / Office Ranking" description="Departments ranked by feedback volume." />
              {isLoading ? (
                <SkeletonTable rows={departmentRanking.length || 2} columns={3} />
              ) : (
                <Table
                  columns={rankingColumns}
                  rows={departmentRanking}
                  rowKey="departmentId"
                  emptyMessage="No feedback yet."
                />
              )}
            </Card>

            <Card className="p-6">
              <SectionHeader title="Live Monitoring Summary" description="Current tablet status across the institution." />
              {isLiveLoading ? (
                <ChartSkeleton />
              ) : (
                <StatusDonutChart
                  segments={tabletStatusSegments}
                  emptyIcon="tablet_android"
                  emptyTitle="No tablets registered yet"
                />
              )}
            </Card>
          </div>

          <Card className="mb-6 p-6">
            <SectionHeader title="Monthly Feedback Overview" description="System-wide feedback volume by month." />
            {isLoading ? <ChartSkeleton /> : <MonthlyFeedbackBreakdownChart data={charts.feedbackByMonth} />}
          </Card>

          <Card className="mb-6 p-6">
            <SectionHeader title="Service Quality" description="Institution-wide Courtesy, Clarity, and Waiting Time averages." />
            <ServiceQualitySummaryCards serviceQuality={serviceQuality} isLoading={isRatingLoading} />
          </Card>

          <Card className="mb-6 overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader title="Office x Service Quality Category" description="Cross-department comparison across the three management dimensions." />
            </div>
            <div className="px-0 pb-6">
              {isRatingLoading ? (
                <SkeletonTable rows={2} columns={5} />
              ) : (
                <ServiceQualityHeatmapTable data={serviceQuality.byDepartment} />
              )}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader
                title="Recent Activity"
                description="The most recently submitted feedback sessions, institution-wide. Read-only."
              />
            </div>
            {isLoading ? (
              <div className="px-6 pb-6">
                <SkeletonTable rows={5} columns={4} />
              </div>
            ) : (
              <div className="px-0 pb-6">
                <RecentFeedbackTable
                  sessions={recentFeedback}
                  surveyTitleById={surveyTitleById}
                  departmentNameById={departmentNameById}
                />
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

export default SeniorLeadershipDashboard;
