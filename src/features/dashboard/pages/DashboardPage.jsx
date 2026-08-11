import { useMemo, useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Select from '../../../components/ui/Select.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import { useDashboardSummary } from '../hooks/useDashboardSummary.js';
import SummaryCards from '../components/SummaryCards.jsx';
import SatisfactionKpiCards from '../../reports/components/SatisfactionKpiCards.jsx';
import FeedbackTrendChart from '../components/FeedbackTrendChart.jsx';
import FeedbackByDepartmentChart from '../components/FeedbackByDepartmentChart.jsx';
import FeedbackBySurveyChart from '../components/FeedbackBySurveyChart.jsx';
import MonthlyFeedbackBreakdownChart from '../components/MonthlyFeedbackBreakdownChart.jsx';
import StatusDonutChart from '../components/StatusDonutChart.jsx';
import RecentFeedbackTable from '../components/RecentFeedbackTable.jsx';
import SeniorLeadershipDashboard from '../components/SeniorLeadershipDashboard.jsx';
import { TREND_DAY_OPTIONS, TABLET_STATUS_CHART_COLORS, SURVEY_STATUS_CHART_COLORS } from '../constants/index.js';

const CHART_HEIGHT_PX = 260;

/**
 * Matches each chart's own fixed 260px height (see FeedbackTrendChart.jsx
 * etc.) so the layout doesn't jump once real data replaces it — every
 * other list/report page in the app (Feedback, Tablets, Reports, ...)
 * shows a skeleton while loading; Dashboard's chart cards previously
 * rendered nothing at all during the same window.
 */
function ChartSkeleton() {
  return (
    <div
      className="animate-pulse rounded-lg bg-surface-container-high"
      style={{ height: CHART_HEIGHT_PX }}
    />
  );
}

/**
 * Conversion of rawhtml/dashboard.html — see docs/DECISIONS.md and the
 * P7.0 completion report's "Dashboard Architecture" section for the full
 * reasoning. Summary: the raw HTML's shell/layout/StatCard visual
 * language is preserved (filter bar, card grid, chart panels, recent
 * feedback table); every number and "chart" in it was decorative/
 * hardcoded (see docs/SCREEN_INVENTORY.md #3's Hardcoded Data note) and
 * is replaced here with live, role-scoped data from
 * `GET /api/v1/dashboard/summary`. The raw HTML's CSS-simulated bar/donut
 * charts become real Recharts charts. "Logged-in Personnel"/"Top
 * Performing" personnel and "Critical Alerts" are dropped entirely — no
 * login-session tracking or personnel-scoring concept exists anywhere in
 * this data model, and inventing one would violate this phase's "Do not
 * invent fake metrics" instruction; Critical Alerts was already deferred,
 * unbuilt, in Live Monitoring (P6.2) for the identical reason.
 *
 * Handles Super Admin/Department Head/Personnel — unchanged from
 * V2.1.1. Split out of `DashboardPage` (V2.2) so the Senior Leadership
 * branch there can return before any hook in this component runs: two
 * components with their own fixed hook order each, rather than one
 * component conditionally skipping hooks after an early return
 * (react-hooks/rules-of-hooks forbids the latter even when the branch
 * is stable for the lifetime of a mounted role).
 */
function OperationalDashboard({ user }) {
  const isSuperAdmin = user?.role === 'super_admin';

  const [trendDays, setTrendDays] = useState(7);
  const { cards, charts, recentFeedback, satisfactionKpi, isLoading, error, reload } = useDashboardSummary(trendDays);

  const surveyTitleById = useMemo(
    () => Object.fromEntries(charts.feedbackBySurvey.map((row) => [row.surveyId, row.surveyTitle])),
    [charts.feedbackBySurvey],
  );
  const departmentNameById = useMemo(
    () => Object.fromEntries(charts.feedbackByDepartment.map((row) => [row.departmentId, row.departmentName])),
    [charts.feedbackByDepartment],
  );

  const tabletStatusSegments = [
    { key: 'online', label: 'Online', value: charts.tabletStatusDistribution.online, color: TABLET_STATUS_CHART_COLORS.online },
    { key: 'offline', label: 'Offline', value: charts.tabletStatusDistribution.offline, color: TABLET_STATUS_CHART_COLORS.offline },
    { key: 'inactive', label: 'Inactive', value: charts.tabletStatusDistribution.inactive, color: TABLET_STATUS_CHART_COLORS.inactive },
  ];

  const surveyStatusSegments = [
    { key: 'draft', label: 'Draft', value: charts.surveyStatusDistribution.draft, color: SURVEY_STATUS_CHART_COLORS.draft },
    { key: 'published', label: 'Published', value: charts.surveyStatusDistribution.published, color: SURVEY_STATUS_CHART_COLORS.published },
    { key: 'archived', label: 'Archived', value: charts.surveyStatusDistribution.archived, color: SURVEY_STATUS_CHART_COLORS.archived },
  ];

  return (
    <div>
      <PageTitle
        title="Dashboard"
        description={
          isSuperAdmin
            ? 'System-wide operational overview.'
            : 'Operational overview for your department.'
        }
      />

      {error ? (
        <Card className="p-6">
          <ErrorState description="Unable to load the dashboard." onRetry={reload} />
        </Card>
      ) : (
        <>
          <SummaryCards cards={cards} isLoading={isLoading} />

          <Card className="mb-6 p-6">
            <SectionHeader
              title="Satisfaction KPI"
              description={
                isSuperAdmin
                  ? 'System-wide actual satisfaction vs. the configured target.'
                  : 'Actual satisfaction vs. the configured target for your department.'
              }
            />
            <SatisfactionKpiCards satisfactionKpi={satisfactionKpi} isLoading={isLoading} />
          </Card>

          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-6">
              <SectionHeader
                title="Feedback Trend"
                description="Sessions submitted per day."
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
              <SectionHeader title="Feedback by Survey" description="Sessions collected per survey." />
              {isLoading ? <ChartSkeleton /> : <FeedbackBySurveyChart data={charts.feedbackBySurvey} />}
            </Card>

            <Card className="p-6">
              <SectionHeader title="Tablet Status" description="Current online/offline/inactive breakdown." />
              {isLoading ? (
                <ChartSkeleton />
              ) : (
                <StatusDonutChart
                  segments={tabletStatusSegments}
                  emptyIcon="tablet_android"
                  emptyTitle="No tablets registered yet"
                />
              )}
            </Card>

            <Card className="p-6">
              <SectionHeader title="Survey Status" description="Draft, published, and archived surveys." />
              {isLoading ? (
                <ChartSkeleton />
              ) : (
                <StatusDonutChart
                  segments={surveyStatusSegments}
                  emptyIcon="fact_check"
                  emptyTitle="No surveys yet"
                />
              )}
            </Card>

            {isSuperAdmin && (
              <Card className="p-6 lg:col-span-2">
                <SectionHeader title="Feedback by Department" description="System-wide comparison across departments." />
                {isLoading ? <ChartSkeleton /> : <FeedbackByDepartmentChart data={charts.feedbackByDepartment} />}
              </Card>
            )}
          </div>

          <Card className="mb-6 p-6">
            <SectionHeader
              title="Monthly Feedback Breakdown"
              description={
                isSuperAdmin
                  ? 'System-wide feedback volume by month.'
                  : 'Feedback volume by month for your department.'
              }
            />
            {isLoading ? <ChartSkeleton /> : <MonthlyFeedbackBreakdownChart data={charts.feedbackByMonth} />}
          </Card>

          <Card className="overflow-hidden">
            <div className="p-6 pb-0">
              <SectionHeader
                title="Recent Activity"
                description="The most recently submitted feedback sessions. Read-only."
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

/**
 * V2.2 — role-aware dashboard selection: Senior Leadership (a global,
 * read-only role distinct from Super Admin — see
 * backend/docs/v2/V2_2_SENIOR_LEADERSHIP.md) gets its own strategic
 * dashboard composition (SeniorLeadershipDashboard.jsx) instead of
 * OperationalDashboard above, since its planning doc
 * (frontend/docs/v2/V2_2_ROLE_DASHBOARDS.md) calls for metrics — Rating
 * Distribution, a Department/Office ranking, a Live Monitoring summary
 * — OperationalDashboard never shows. This wrapper calls no hooks of
 * its own beyond `useAuth`, so branching here never violates
 * rules-of-hooks.
 */
function DashboardPage() {
  const { user } = useAuth();

  if (user?.role === 'senior_leadership') {
    return <SeniorLeadershipDashboard />;
  }

  return <OperationalDashboard user={user} />;
}

export default DashboardPage;
