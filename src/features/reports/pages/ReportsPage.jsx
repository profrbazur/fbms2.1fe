import { useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Tabs from '../../../components/ui/Tabs.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import SkeletonCard from '../../../components/common/SkeletonCard.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import { isGlobalRole } from '../../../utils/roles.js';
import { useReportsReferenceData } from '../hooks/useReportsReferenceData.js';
import { useFeedbackSummaryReport } from '../hooks/useFeedbackSummaryReport.js';
import ReportFiltersBar from '../components/ReportFiltersBar.jsx';
import ReportSummaryCards from '../components/ReportSummaryCards.jsx';
import FeedbackTrendChart from '../components/FeedbackTrendChart.jsx';
import RatingDistributionChart from '../components/RatingDistributionChart.jsx';
import FeedbackByDepartmentTable from '../components/FeedbackByDepartmentTable.jsx';
import FeedbackBySurveyTable from '../components/FeedbackBySurveyTable.jsx';
import FeedbackByLocationTable from '../components/FeedbackByLocationTable.jsx';
import SurveyPerformanceTable from '../components/SurveyPerformanceTable.jsx';
import TabletContributionTable from '../components/TabletContributionTable.jsx';
import ServiceQualitySummaryCards from '../components/ServiceQualitySummaryCards.jsx';
import SatisfactionKpiCards from '../components/SatisfactionKpiCards.jsx';
import ServiceQualityHeatmapTable from '../components/ServiceQualityHeatmapTable.jsx';
import ServiceTypeBreakdownTable from '../components/ServiceTypeBreakdownTable.jsx';
import RespondentTypeBreakdownTable from '../components/RespondentTypeBreakdownTable.jsx';
import ServiceTypeRespondentCrossTable from '../components/ServiceTypeRespondentCrossTable.jsx';
import { buildFeedbackSummaryCsv, downloadCsv } from '../utils/csvExport.js';
import { REPORT_TABS } from '../constants/index.js';

const INITIAL_FILTERS = { dateFrom: '', dateTo: '', departmentId: '', locationId: '', surveyId: '' };

/**
 * Conversion of rawhtml/reports.html — its filter bar / executive-summary
 * card grid / bento chart layout / breakdown tables are preserved in
 * spirit; every hardcoded number and CSS-simulated chart is replaced with
 * live, role-scoped data from `GET /api/v1/reports/feedback-summary`. Its
 * Sentiment Overview (positive/negative %, "Top Keyword"/"Common Issue"),
 * Resolution Performance, "Saved Reports History", and PDF/XLSX "Generate
 * Report" modal are not converted — no sentiment-analysis, resolution-
 * workflow, or saved-report-file concept exists anywhere in this data
 * model (the same category of scope correction ADR-021/ADR-030 already
 * made for Personnel/Feedback), and this phase explicitly excludes
 * sentiment analysis / PDF / scheduled reports. Content is split into
 * tabs (Overview / Breakdown / Survey Performance / Tablet Contribution)
 * rather than one long scroll, per this phase's own "tabs or clear report
 * sections" UX guidance.
 */
function ReportsPage() {
  const { user } = useAuth();
  // V2.2: Senior Leadership is a second global (institution-wide),
  // read-only role — it gets the same read-only department-narrowing
  // filter Super Admin already has here, never any mutation capability.
  const canBrowseAllDepartments = isGlobalRole(user?.role);

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [trendDays, setTrendDays] = useState(7);
  const [activeTab, setActiveTab] = useState('overview');

  const { departments, locations, surveys, isLoading: isReferenceDataLoading } = useReportsReferenceData();

  const report = useFeedbackSummaryReport({
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    departmentId: canBrowseAllDepartments ? filters.departmentId || undefined : undefined,
    locationId: filters.locationId || undefined,
    surveyId: filters.surveyId || undefined,
    trendDays,
  });

  const hasCustomDateRange = Boolean(filters.dateFrom && filters.dateTo);
  const isEmpty = !report.isLoading && !report.error && report.summary.totalFeedback === 0;

  const handleFilterChange = (patch) => setFilters((prev) => ({ ...prev, ...patch }));
  const handleClearFilters = () => setFilters(INITIAL_FILTERS);
  const handleExport = () => downloadCsv(`feedback-report-${new Date().toISOString().slice(0, 10)}.csv`, buildFeedbackSummaryCsv(report));

  const canExport = !report.isLoading && !report.error;

  return (
    <div>
      <PageTitle
        title="Reports & Analytics"
        description={
          canBrowseAllDepartments
            ? 'Analyze feedback, ratings, and operational trends across all departments.'
            : 'Analyze feedback, ratings, and operational trends for your department.'
        }
      />

      <ReportFiltersBar
        isSuperAdmin={canBrowseAllDepartments}
        dateFrom={filters.dateFrom}
        dateTo={filters.dateTo}
        departmentId={filters.departmentId}
        locationId={filters.locationId}
        surveyId={filters.surveyId}
        departments={departments}
        locations={locations}
        surveys={surveys}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
        onExport={handleExport}
        exportDisabled={!canExport || isReferenceDataLoading}
      />

      {report.error ? (
        <Card className="p-6">
          <ErrorState description="Unable to load the report." onRetry={report.reload} />
        </Card>
      ) : report.isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
          <SkeletonTable rows={5} columns={4} />
        </div>
      ) : isEmpty ? (
        <Card className="p-6">
          <EmptyState
            icon="bar_chart"
            title="No feedback data yet"
            description="No feedback matches the current filters. Try widening the date range or clearing filters."
          />
        </Card>
      ) : (
        <>
          <ReportSummaryCards summary={report.summary} isLoading={report.isLoading} />

          <Tabs tabs={REPORT_TABS} activeKey={activeTab} onChange={setActiveTab} />

          <div className="mt-6" role="tabpanel" id={`tabpanel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <Card className="p-6">
                  <SectionHeader
                    title="Satisfaction KPI"
                    description={
                      canBrowseAllDepartments
                        ? 'Institution-wide actual satisfaction vs. the configured target.'
                        : 'Your department\'s actual satisfaction vs. the configured target.'
                    }
                  />
                  <SatisfactionKpiCards satisfactionKpi={report.satisfactionKpi} isLoading={report.isLoading} />
                </Card>

                {/* V2.1.1 (Issue 3 fix): a shared "Analysis Period" control
                    above both charts, rather than living inside Feedback
                    Trend's own card as if only that chart used it — the
                    backend now applies this exact same 7/30-day window to
                    Rating Distribution too (analyticsService.js's
                    applyDefaultAnalysisWindow), so both charts always
                    refresh together against one period. Hidden once an
                    explicit custom date range is selected, same as before
                    — that range already scopes both charts via the
                    top-level filter bar instead. */}
                {!hasCustomDateRange && (
                  <div className="flex items-center gap-3">
                    <span id="analysis-period-label" className="text-sm font-medium text-on-surface-variant">
                      Analysis Period:
                    </span>
                    <div
                      role="group"
                      aria-labelledby="analysis-period-label"
                      className="flex gap-1 rounded-lg bg-surface-container p-1 text-xs"
                    >
                      {[7, 30].map((days) => (
                        <button
                          key={days}
                          type="button"
                          aria-pressed={days === trendDays}
                          onClick={() => setTrendDays(days)}
                          className={
                            days === trendDays
                              ? 'rounded bg-surface px-3 py-1 font-semibold shadow-sm'
                              : 'rounded px-3 py-1 text-on-surface-variant'
                          }
                        >
                          {days === 7 ? '7 Days' : '30 Days'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <Card className="p-6">
                    <SectionHeader
                      title="Feedback Trend"
                      description={hasCustomDateRange ? 'Sessions submitted within the selected date range.' : 'Sessions submitted per day.'}
                    />
                    <FeedbackTrendChart data={report.feedbackTrend} />
                  </Card>

                  <Card className="p-6">
                    <SectionHeader
                      title="Rating Distribution"
                      description={
                        hasCustomDateRange
                          ? 'Responses to rating-type questions within the selected date range.'
                          : 'Responses to rating-type questions, same period as Feedback Trend.'
                      }
                    />
                    <RatingDistributionChart data={report.ratingDistribution} />
                  </Card>
                </div>
              </div>
            )}

            {activeTab === 'breakdown' && (
              <div className="space-y-6">
                {canBrowseAllDepartments && (
                  <Card className="overflow-hidden">
                    <div className="p-6 pb-0">
                      <SectionHeader title="Feedback by Department" description="System-wide comparison across departments." />
                    </div>
                    <div className="px-0 pb-6">
                      <FeedbackByDepartmentTable data={report.feedbackByDepartment} />
                    </div>
                  </Card>
                )}

                <Card className="overflow-hidden">
                  <div className="p-6 pb-0">
                    <SectionHeader title="Feedback by Survey" description="Sessions collected per survey." />
                  </div>
                  <div className="px-0 pb-6">
                    <FeedbackBySurveyTable data={report.feedbackBySurvey} />
                  </div>
                </Card>

                <Card className="overflow-hidden">
                  <div className="p-6 pb-0">
                    <SectionHeader title="Feedback by Location" description="Sessions collected per location." />
                  </div>
                  <div className="px-0 pb-6">
                    <FeedbackByLocationTable data={report.feedbackByLocation} />
                  </div>
                </Card>
              </div>
            )}

            {activeTab === 'serviceQuality' && (
              <div className="space-y-6">
                <Card className="p-6">
                  <SectionHeader
                    title="Service Quality"
                    description={
                      canBrowseAllDepartments
                        ? 'Institution-wide Courtesy, Clarity, and Waiting Time averages.'
                        : 'Courtesy, Clarity, and Waiting Time averages for your department.'
                    }
                  />
                  <ServiceQualitySummaryCards serviceQuality={report.serviceQuality} isLoading={report.isLoading} />
                </Card>

                {canBrowseAllDepartments && (
                  <Card className="overflow-hidden">
                    <div className="p-6 pb-0">
                      <SectionHeader title="Office x Service Quality Category" description="Cross-department comparison across the three management dimensions." />
                    </div>
                    <div className="px-0 pb-6">
                      <ServiceQualityHeatmapTable data={report.serviceQuality.byDepartment} />
                    </div>
                  </Card>
                )}
              </div>
            )}

            {activeTab === 'serviceTypes' && (
              <Card className="overflow-hidden">
                <div className="p-6 pb-0">
                  <SectionHeader
                    title="Service Type Breakdown"
                    description={
                      canBrowseAllDepartments
                        ? 'Volume, average rating, and Courtesy/Clarity/Waiting Time for every service type across departments.'
                        : 'Volume, average rating, and Courtesy/Clarity/Waiting Time for your department\'s service types.'
                    }
                  />
                </div>
                <div className="px-0 pb-6">
                  <ServiceTypeBreakdownTable
                    feedbackByServiceType={report.feedbackByServiceType}
                    serviceQualityByServiceType={report.serviceQuality.byServiceType}
                  />
                </div>
              </Card>
            )}

            {activeTab === 'respondentTypes' && (
              <div className="space-y-6">
                <Card className="overflow-hidden">
                  <div className="p-6 pb-0">
                    <SectionHeader
                      title="Respondent Type Breakdown"
                      description="Anonymous classification only — volume, average rating, and Courtesy/Clarity/Waiting Time per respondent type. No respondent name or identifying information is ever collected."
                    />
                  </div>
                  <div className="px-0 pb-6">
                    <RespondentTypeBreakdownTable
                      feedbackByRespondentType={report.feedbackByRespondentType}
                      serviceQualityByRespondentType={report.serviceQuality.byRespondentType}
                    />
                  </div>
                </Card>

                <Card className="overflow-hidden">
                  <div className="p-6 pb-0">
                    <SectionHeader
                      title="Service Type × Respondent Type"
                      description="Volume and average rating for each service type / respondent type combination."
                    />
                  </div>
                  <div className="px-0 pb-6">
                    <ServiceTypeRespondentCrossTable data={report.feedbackByServiceTypeAndRespondentType} />
                  </div>
                </Card>
              </div>
            )}

            {activeTab === 'surveys' && (
              <Card className="overflow-hidden">
                <div className="p-6 pb-0">
                  <SectionHeader title="Survey Performance" description="Feedback volume and average rating per survey." />
                </div>
                <div className="px-0 pb-6">
                  <SurveyPerformanceTable data={report.surveyPerformance} />
                </div>
              </Card>
            )}

            {activeTab === 'tablets' && (
              <Card className="overflow-hidden">
                <div className="p-6 pb-0">
                  <SectionHeader title="Tablet Contribution" description="Feedback collected per tablet. For live device status, see Live Monitoring." />
                </div>
                <div className="px-0 pb-6">
                  <TabletContributionTable data={report.tabletContribution} />
                </div>
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default ReportsPage;
