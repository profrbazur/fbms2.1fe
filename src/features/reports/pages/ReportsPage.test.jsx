import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReportsPage from './ReportsPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/reportsApi.js', () => ({ fetchFeedbackSummaryReport: vi.fn() }));
vi.mock('../api/departmentsApi.js', () => ({ fetchDepartments: vi.fn() }));
vi.mock('../api/locationsApi.js', () => ({ fetchLocations: vi.fn() }));
vi.mock('../api/surveysApi.js', () => ({ fetchSurveysList: vi.fn() }));

import { useAuth } from '../../../hooks/useAuth.js';
import { fetchFeedbackSummaryReport } from '../api/reportsApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';
import { fetchSurveysList } from '../api/surveysApi.js';

const REPORT = {
  filters: { dateFrom: null, dateTo: null, departmentId: null, locationId: null, surveyId: null },
  summary: {
    totalFeedback: 10,
    averageRating: 3.7,
    feedbackToday: 0,
    feedbackThisWeek: 2,
    feedbackThisMonth: 4,
    activeSurveysCount: 2,
    activeTabletsCount: 4,
    departmentsRepresented: 2,
  },
  feedbackTrend: [
    { date: '2026-08-01', count: 0 },
    { date: '2026-08-02', count: 2 },
  ],
  ratingDistribution: [
    { rating: 1, count: 1, percentage: 10 },
    { rating: 2, count: 1, percentage: 10 },
    { rating: 3, count: 2, percentage: 20 },
    { rating: 4, count: 2, percentage: 20 },
    { rating: 5, count: 4, percentage: 40 },
  ],
  feedbackByDepartment: [
    { departmentId: 'd1', departmentName: 'Registrar', count: 8, averageRating: 3.625 },
    { departmentId: 'd2', departmentName: 'Library', count: 2, averageRating: 4 },
  ],
  feedbackBySurvey: [
    { surveyId: 'sv1', surveyTitle: 'General Service Feedback', count: 6, averageRating: 3.33 },
    { surveyId: 'sv2', surveyTitle: 'Registrar Office Feedback', count: 4, averageRating: 4.25 },
  ],
  feedbackByLocation: [
    { locationId: 'l1', locationName: 'Registrar Main Counter', departmentId: 'd1', departmentName: 'Registrar', count: 5, averageRating: 3.6 },
  ],
  // V2.6 — deliberately distinct values from feedbackByDepartment/serviceQuality above.
  feedbackByServiceType: [
    { serviceTypeId: 'st1', serviceTypeName: 'Enrollment / Registration', departmentId: 'd1', count: 3, averageRating: 4.5 },
    { serviceTypeId: 'st2', serviceTypeName: 'Borrowing / Returning', departmentId: 'd2', count: 2, averageRating: 3.9 },
  ],
  // V2.7 — deliberately distinct values from feedbackByServiceType above.
  feedbackByRespondentType: [
    { respondentType: 'student', respondentTypeLabel: 'Student', count: 4, averageRating: 4.69 },
    { respondentType: 'employee', respondentTypeLabel: 'Employee', count: 3, averageRating: 3.44 },
  ],
  feedbackByServiceTypeAndRespondentType: [
    { serviceTypeId: 'st1', serviceTypeName: 'Enrollment / Registration', departmentId: 'd1', respondentType: 'student', respondentTypeLabel: 'Student', count: 1, averageRating: 4.75 },
    { serviceTypeId: 'st2', serviceTypeName: 'Borrowing / Returning', departmentId: 'd2', respondentType: 'employee', respondentTypeLabel: 'Employee', count: 1, averageRating: 3.75 },
  ],
  surveyPerformance: [
    { surveyId: 'sv1', title: 'General Service Feedback', assignmentType: 'Global', isPublished: true, feedbackCount: 6, averageRating: 3.33 },
    { surveyId: 'sv3', title: 'Library Services Feedback', assignmentType: 'Department', isPublished: false, feedbackCount: 0, averageRating: null },
  ],
  tabletContribution: [
    {
      tabletId: 't1',
      deviceName: 'Registrar Main Counter Kiosk',
      departmentId: 'd1',
      departmentName: 'Registrar',
      locationId: 'l1',
      locationName: 'Registrar Main Counter',
      feedbackCount: 5,
      lastFeedbackAt: '2026-08-03T10:10:00.000Z',
    },
  ],
  // V2.5 — deliberately all-distinct values so text-content assertions
  // never collide with each other.
  serviceQuality: {
    courtesy: 4.17,
    clarity: 4.21,
    waitingTime: 3.83,
    overall: 4.07,
    byDepartment: [
      { departmentId: 'd2', departmentName: 'Library', courtesy: 3.5, clarity: 4.0, waitingTime: 4.5, overall: 4.0 },
      { departmentId: 'd1', departmentName: 'Registrar', courtesy: 4.5, clarity: 4.25, waitingTime: 3.5, overall: 4.08 },
    ],
    // V2.6 — joined onto feedbackByServiceType by serviceTypeId in ServiceTypeBreakdownTable.
    byServiceType: [
      { serviceTypeId: 'st2', serviceTypeName: 'Borrowing / Returning', departmentId: 'd2', courtesy: 3.2, clarity: 3.6, waitingTime: 4.4, overall: 3.73 },
      { serviceTypeId: 'st1', serviceTypeName: 'Enrollment / Registration', departmentId: 'd1', courtesy: 4.6, clarity: 4.4, waitingTime: 3.4, overall: 4.13 },
    ],
    // V2.7 — joined onto feedbackByRespondentType by respondentType in RespondentTypeBreakdownTable.
    byRespondentType: [
      { respondentType: 'employee', respondentTypeLabel: 'Employee', courtesy: 4.0, clarity: 3.5, waitingTime: 3.0, overall: 3.5 },
      { respondentType: 'student', respondentTypeLabel: 'Student', courtesy: 4.33, clarity: 4.67, waitingTime: 4.67, overall: 4.56 },
    ],
  },
  // V2.8 — deliberately distinct values from summary.averageRating/serviceQuality above.
  satisfactionKpi: {
    target: 4.1,
    actual: 3.75,
    variance: -0.35,
    status: 'below_target',
    trend: { direction: 'up', previousActual: 3.6 },
  },
};

function mockAsRole(role) {
  const isGlobal = role === 'super_admin' || role === 'senior_leadership';
  useAuth.mockReturnValue({ user: { role, departmentId: isGlobal ? null : 'd1' } });
}

function mockReferenceData() {
  fetchDepartments.mockResolvedValue({ data: { data: { departments: [{ _id: 'd1', name: 'Registrar' }, { _id: 'd2', name: 'Library' }] } } });
  fetchLocations.mockResolvedValue({ data: { data: { locations: [{ _id: 'l1', name: 'Registrar Main Counter' }] } } });
  fetchSurveysList.mockResolvedValue({ data: { data: { surveys: [{ _id: 'sv1', title: 'General Service Feedback' }] } } });
}

beforeEach(() => {
  vi.clearAllMocks();
  mockReferenceData();
});

describe('ReportsPage', () => {
  it('renders the summary cards with values from the API', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);

    expect(await screen.findByText('Total Feedback')).toBeInTheDocument();
    expect(screen.getByText('Average Rating')).toBeInTheDocument();
    expect(screen.getByText('Feedback Today')).toBeInTheDocument();
    expect(screen.getByText('Feedback This Week')).toBeInTheDocument();
    expect(screen.getByText('Feedback This Month')).toBeInTheDocument();
    expect(screen.getByText('Active Surveys')).toBeInTheDocument();
    expect(screen.getByText('Active Tablets')).toBeInTheDocument();
    expect(screen.getByText('Departments Represented')).toBeInTheDocument();

    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('3.7')).toBeInTheDocument();
  });

  it('shows a loading state before data resolves', async () => {
    mockAsRole('super_admin');
    let resolvePromise;
    fetchFeedbackSummaryReport.mockReturnValue(new Promise((resolve) => { resolvePromise = resolve; }));

    render(<ReportsPage />);
    expect(screen.queryByText('Total Feedback')).not.toBeInTheDocument();

    resolvePromise({ data: { data: REPORT } });
    expect(await screen.findByText('Total Feedback')).toBeInTheDocument();
  });

  it('renders an error state with a retry action when the request fails', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockRejectedValue(new Error('Network error'));

    render(<ReportsPage />);

    expect(await screen.findByText(/unable to load the report/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('shows an empty state when no feedback matches the current filters', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({
      data: { data: { ...REPORT, summary: { ...REPORT.summary, totalFeedback: 0 } } },
    });

    render(<ReportsPage />);

    expect(await screen.findByText(/no feedback data yet/i)).toBeInTheDocument();
  });

  it('shows the Super Admin department filter for a Super Admin', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.getByLabelText(/^department$/i)).toBeInTheDocument();
  });

  it('does not show the department filter for a department-scoped role', async () => {
    mockAsRole('department_head');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.queryByLabelText(/^department$/i)).not.toBeInTheDocument();
  });

  // V2.2 Final QA Correction: Senior Leadership is a second global,
  // read-only role — it gets the same read-only department filter Super
  // Admin already has, since it's a read-only exploration control, not a
  // mutation capability.
  it('shows the department filter for senior_leadership, same as Super Admin', async () => {
    mockAsRole('senior_leadership');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.getByLabelText(/^department$/i)).toBeInTheDocument();
  });

  it('selecting a department for senior_leadership requests that department\'s data', async () => {
    mockAsRole('senior_leadership');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.selectOptions(screen.getByLabelText(/^department$/i), 'd1');

    await waitFor(() =>
      expect(fetchFeedbackSummaryReport).toHaveBeenLastCalledWith(expect.objectContaining({ departmentId: 'd1' })),
    );
  });

  it('senior_leadership sees the cross-department Feedback by Department table, same as Super Admin', async () => {
    mockAsRole('senior_leadership');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Breakdown' }));

    expect(await screen.findByText('Feedback by Department')).toBeInTheDocument();
  });

  it('senior_leadership sees no export/mutation controls beyond the existing read-only CSV export', async () => {
    mockAsRole('senior_leadership');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.queryByRole('button', { name: /^(add|create|edit|delete|save)/i })).not.toBeInTheDocument();
  });

  it('always shows location and survey filters for every role', async () => {
    mockAsRole('personnel');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.getByLabelText(/^location$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^survey$/i)).toBeInTheDocument();
  });

  it('renders the Satisfaction KPI section with Actual/Target/Variance/Status in the Overview tab (V2.8)', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.getByText('Satisfaction KPI')).toBeInTheDocument();
    expect(screen.getByText('4.10')).toBeInTheDocument();
    expect(screen.getByText('3.75')).toBeInTheDocument();
    expect(screen.getByText('-0.35')).toBeInTheDocument();
    expect(screen.getByText('Below Target')).toBeInTheDocument();
  });

  it('renders the Feedback Trend and Rating Distribution charts in the Overview tab by default', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.getByText('Feedback Trend')).toBeInTheDocument();
    expect(screen.getByText('Rating Distribution')).toBeInTheDocument();
  });

  // V2.1.1 (Issue 3 fix): the 7/30-day toggle used to live inside Feedback
  // Trend's own card, implying only that chart used it. It's now one
  // shared control above both charts, backed by the page's single
  // `trendDays` state — these tests prove it's not duplicated per chart
  // and that both charts refresh together against the same period.
  it('shows one shared Analysis Period control for the Overview tab, not duplicated per chart', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.getByText('Analysis Period:')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: '7 Days' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: '30 Days' })).toHaveLength(1);
  });

  it('switching the shared Analysis Period to 30 Days re-fetches once, driving both Feedback Trend and Rating Distribution from the same call', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(fetchFeedbackSummaryReport).toHaveBeenLastCalledWith(expect.objectContaining({ trendDays: 7 }));
    expect(fetchFeedbackSummaryReport).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: '30 Days' }));

    await waitFor(() =>
      expect(fetchFeedbackSummaryReport).toHaveBeenLastCalledWith(expect.objectContaining({ trendDays: 30 })),
    );
    // Exactly one re-fetch for the period change — no per-chart duplicated
    // fetch/state driving Feedback Trend and Rating Distribution separately.
    expect(fetchFeedbackSummaryReport).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: '30 Days' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('hides the Analysis Period control once a custom date range is selected', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.getByText('Analysis Period:')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/start date/i), '2026-08-01');
    await user.type(screen.getByLabelText(/end date/i), '2026-08-05');

    await waitFor(() => expect(screen.queryByText('Analysis Period:')).not.toBeInTheDocument());
  });

  it('renders the breakdown tables when the Breakdown tab is selected', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Breakdown' }));

    expect(await screen.findByText('Feedback by Department')).toBeInTheDocument();
    expect(screen.getByText('Feedback by Survey')).toBeInTheDocument();
    expect(screen.getByText('Feedback by Location')).toBeInTheDocument();
    expect(screen.getAllByText('Registrar').length).toBeGreaterThan(0);
    expect(screen.getAllByText('General Service Feedback').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Registrar Main Counter').length).toBeGreaterThan(0);
  });

  it('hides the cross-department Feedback by Department table for a scoped role', async () => {
    mockAsRole('department_head');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Breakdown' }));

    expect(screen.queryByText('Feedback by Department')).not.toBeInTheDocument();
    expect(await screen.findByText('Feedback by Survey')).toBeInTheDocument();
  });

  it('renders the Service Quality tab with Courtesy/Clarity/Waiting Time/Overall and the Office heatmap for Super Admin', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Service Quality' }));

    // "Courtesy"/"Clarity"/"Waiting Time"/"Overall" each appear twice —
    // once as a summary StatCard label, once as a heatmap column header.
    await screen.findByText('4.17');
    expect(screen.getAllByText('Courtesy').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Clarity').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Waiting Time').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Overall').length).toBeGreaterThan(0);
    expect(screen.getByText('4.17')).toBeInTheDocument();

    expect(screen.getByText('Office x Service Quality Category')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Library' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar' })).toBeInTheDocument();
  });

  it('hides the Office heatmap (but not the summary cards) for a department-scoped role', async () => {
    mockAsRole('department_head');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Service Quality' }));

    expect(await screen.findByText('Courtesy')).toBeInTheDocument();
    expect(screen.queryByText('Office x Service Quality Category')).not.toBeInTheDocument();
  });

  it('renders the Service Types tab with volume, average rating, and quality dimensions per service type', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Service Types' }));

    expect(await screen.findByText('Enrollment / Registration')).toBeInTheDocument();
    expect(screen.getByText('Borrowing / Returning')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '4.50' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '4.13' })).toBeInTheDocument();
  });

  it('the Service Types tab is visible for a department-scoped role too (not hidden like the Office heatmap)', async () => {
    mockAsRole('department_head');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Service Types' }));

    expect(await screen.findByText('Enrollment / Registration')).toBeInTheDocument();
  });

  it('renders the Respondent Types tab with volume, average rating, and quality dimensions per respondent type, plus the service type x respondent type cross-tab', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Respondent Types' }));

    // "Student"/"Employee" each appear twice (once in the breakdown
    // table, once in the cross-tab table's Respondent Type column).
    expect((await screen.findAllByText('Student')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Employee').length).toBeGreaterThan(0);
    expect(screen.getByRole('cell', { name: '4.69' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '3.44' })).toBeInTheDocument();
    // The cross-tab table's own Service Type column re-uses the same
    // service type names already asserted in the Service Types tab test.
    expect(screen.getAllByText('Enrollment / Registration').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Borrowing / Returning').length).toBeGreaterThan(0);
  });

  it('the Respondent Types tab is visible for a department-scoped role too (not hidden like the Office heatmap)', async () => {
    mockAsRole('department_head');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Respondent Types' }));

    expect((await screen.findAllByText('Student')).length).toBeGreaterThan(0);
  });

  it('renders the Survey Performance table, including a draft zero-feedback survey', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Survey Performance' }));

    expect(await screen.findByText('Library Services Feedback')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(screen.getByText('Published')).toBeInTheDocument();
  });

  it('renders the Tablet Contribution table', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('tab', { name: 'Tablet Contribution' }));

    expect(await screen.findByText('Registrar Main Counter Kiosk')).toBeInTheDocument();
  });

  it('re-fetches when a date filter changes', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.type(screen.getByLabelText(/start date/i), '2026-08-01');

    await waitFor(() =>
      expect(fetchFeedbackSummaryReport).toHaveBeenLastCalledWith(expect.objectContaining({ dateFrom: '2026-08-01' })),
    );
  });

  it('re-fetches when the location filter changes', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.selectOptions(screen.getByLabelText(/^location$/i), 'l1');

    await waitFor(() =>
      expect(fetchFeedbackSummaryReport).toHaveBeenLastCalledWith(expect.objectContaining({ locationId: 'l1' })),
    );
  });

  it('a scoped role\'s departmentId is never sent to the API even though the filter is hidden', async () => {
    mockAsRole('department_head');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(fetchFeedbackSummaryReport).toHaveBeenLastCalledWith(expect.objectContaining({ departmentId: undefined }));
  });

  it('triggers a CSV download when Export is clicked', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const createObjectURL = vi.fn(() => 'blob:mock-url');
    const revokeObjectURL = vi.fn();
    globalThis.URL.createObjectURL = createObjectURL;
    globalThis.URL.revokeObjectURL = revokeObjectURL;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.click(screen.getByRole('button', { name: /export csv/i }));

    expect(createObjectURL).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();

    clickSpy.mockRestore();
  });

  it('has no edit/write controls anywhere on the page (read-only)', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    expect(screen.queryByRole('button', { name: /^edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^delete/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^create/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^publish/i })).not.toBeInTheDocument();
  });

  it('clearing filters resets them and re-fetches with no filters applied', async () => {
    mockAsRole('super_admin');
    fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });

    const user = userEvent.setup();
    render(<ReportsPage />);
    await screen.findByText('Total Feedback');

    await user.selectOptions(screen.getByLabelText(/^location$/i), 'l1');
    await waitFor(() =>
      expect(fetchFeedbackSummaryReport).toHaveBeenLastCalledWith(expect.objectContaining({ locationId: 'l1' })),
    );

    await user.click(screen.getByRole('button', { name: /clear/i }));

    await waitFor(() =>
      expect(fetchFeedbackSummaryReport).toHaveBeenLastCalledWith(expect.objectContaining({ locationId: undefined })),
    );
  });
});
