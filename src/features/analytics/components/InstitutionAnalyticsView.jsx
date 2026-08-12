import { useEffect, useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Select from '../../../components/ui/Select.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import { useAdvancedAnalytics } from '../hooks/useAdvancedAnalytics.js';
import { fetchDepartments } from '../../reports/api/departmentsApi.js';
import { TREND_DAY_OPTIONS } from '../../reports/constants/index.js';
import SatisfactionKpiCards from '../../reports/components/SatisfactionKpiCards.jsx';
import RatingDistributionChart from '../../reports/components/RatingDistributionChart.jsx';
import ServiceQualityHeatmapTable from '../../reports/components/ServiceQualityHeatmapTable.jsx';
import ServiceTypeBreakdownTable from '../../reports/components/ServiceTypeBreakdownTable.jsx';
import RespondentTypeBreakdownTable from '../../reports/components/RespondentTypeBreakdownTable.jsx';
import FeedbackByLocationTable from '../../reports/components/FeedbackByLocationTable.jsx';
import MonthlyFeedbackBreakdownChart from '../../dashboard/components/MonthlyFeedbackBreakdownChart.jsx';
import OfficeRankingTable from './OfficeRankingTable.jsx';
import BuildingPerformanceTable from './BuildingPerformanceTable.jsx';
import PeakHoursChart from './PeakHoursChart.jsx';
import PeriodComparisonCard from './PeriodComparisonCard.jsx';
import InsightsList from './InsightsList.jsx';

const CHART_HEIGHT_PX = 260;

function ChartSkeleton() {
  return <div className="animate-pulse rounded-lg bg-surface-container-high" style={{ height: CHART_HEIGHT_PX }} />;
}

/**
 * V2.9 — Senior Leadership / Super Admin strategic view (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md, frontend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS_UI.md). Reuses Reports' own Service Type/
 * Respondent Type/Service Quality/Rating Distribution/Satisfaction KPI
 * components directly — the backend's institution `data` shape mirrors
 * ReportsSummary's field-by-field convention deliberately so the exact
 * same components work unmodified here. Only the genuinely new sections
 * (Office ranking, Building/Location performance, peak hours, period
 * comparison, insights) get new components.
 */
function InstitutionAnalyticsView() {
  const [departmentId, setDepartmentId] = useState('');
  const [trendDays, setTrendDays] = useState(7);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchDepartments({ isActive: 'true' })
      .then((res) => setDepartments(res.data.data.departments))
      .catch(() => setDepartments([]));
  }, []);

  const { data, insights, isLoading, error, reload } = useAdvancedAnalytics({ departmentId: departmentId || undefined, trendDays });

  return (
    <div>
      <PageTitle title="Advanced Analytics" description="Institution-wide strategic analytics. Read-only." />

      <Card className="mb-6 p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:w-1/2">
          <div>
            <label htmlFor="analytics-department" className="mb-1 block text-xs font-semibold uppercase text-on-surface-variant">
              Department
            </label>
            <Select id="analytics-department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
              <option value="">All Departments</option>
              {departments.map((department) => (
                <option key={department._id} value={department._id}>
                  {department.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="analytics-trend-days" className="mb-1 block text-xs font-semibold uppercase text-on-surface-variant">
              Trend Range
            </label>
            <Select id="analytics-trend-days" value={trendDays} onChange={(e) => setTrendDays(Number(e.target.value))}>
              {TREND_DAY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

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
            <SectionHeader title="Satisfaction KPI" description="Institution-wide actual satisfaction vs. the configured target." />
            <SatisfactionKpiCards satisfactionKpi={data.satisfactionKpi} isLoading={isLoading} />
          </Card>

          <Card className="mb-6 p-6">
            <SectionHeader title="Period Comparison" description="Current period vs. the period immediately before it." />
            <PeriodComparisonCard periodComparison={data.periodComparison} isLoading={isLoading} />
          </Card>

          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-6">
              <SectionHeader title="Monthly Feedback Trend" description="Institution-wide feedback volume by month." />
              {isLoading ? <ChartSkeleton /> : <MonthlyFeedbackBreakdownChart data={data.monthlyTrend ?? []} />}
            </Card>

            <Card className="p-6">
              <SectionHeader title="Rating Distribution" description="Institution-wide rating answers for the selected period." />
              {isLoading ? <ChartSkeleton /> : <RatingDistributionChart data={data.ratingDistribution ?? []} />}
            </Card>

            <Card className="p-6 lg:col-span-2">
              <SectionHeader title="Peak Hours" description="When feedback is submitted, institution-wide." />
              {isLoading ? <ChartSkeleton /> : <PeakHoursChart peakHours={data.peakHours} />}
            </Card>
          </div>

          <Card className="mb-6 overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader title="Office Ranking" description="Departments ranked by average satisfaction." />
            </div>
            <div className="px-0 pb-6">
              {isLoading ? <SkeletonTable rows={2} columns={4} /> : <OfficeRankingTable officeRanking={data.officeRanking} />}
            </div>
          </Card>

          <Card className="mb-6 overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader title="Office × Service Quality Category" description="Cross-department comparison across Courtesy, Clarity, and Waiting Time." />
            </div>
            <div className="px-0 pb-6">
              {isLoading ? <SkeletonTable rows={2} columns={5} /> : <ServiceQualityHeatmapTable data={data.serviceQualityHeatmap} />}
            </div>
          </Card>

          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="overflow-hidden">
              <div className="p-6 pb-0">
                <SectionHeader title="Building Performance" description="Feedback attributed to a staff service session, by Building." />
              </div>
              <div className="px-0 pb-6">
                {isLoading ? <SkeletonTable rows={2} columns={3} /> : <BuildingPerformanceTable buildingPerformance={data.buildingPerformance} />}
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="p-6 pb-0">
                <SectionHeader title="Location / Service Window Performance" description="Feedback volume and average rating, by Location." />
              </div>
              <div className="px-0 pb-6">
                {isLoading ? <SkeletonTable rows={2} columns={4} /> : <FeedbackByLocationTable data={data.locationPerformance ?? []} />}
              </div>
            </Card>
          </div>

          <Card className="mb-6 overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader title="Service Type Performance" description="Institution-wide volume, rating, and quality categories by Service Type." />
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

          <Card className="overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader title="Respondent Type Segmentation" description="Institution-wide volume, rating, and quality categories by Respondent Type." />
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
        </>
      )}
    </div>
  );
}

export default InstitutionAnalyticsView;
