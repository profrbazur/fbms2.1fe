import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DashboardPage from './DashboardPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/dashboardApi.js', () => ({ fetchDashboardSummary: vi.fn() }));
// V2.2: SeniorLeadershipDashboard has its own dedicated test file
// (SeniorLeadershipDashboard.test.jsx) covering its content/data
// sources — mocked here so this file's role-selection test doesn't also
// need to mock Reports'/Live Monitoring's API modules.
vi.mock('../components/SeniorLeadershipDashboard.jsx', () => ({
  default: () => <p>Senior Leadership Dashboard Stub</p>,
}));

import { useAuth } from '../../../hooks/useAuth.js';
import { fetchDashboardSummary } from '../api/dashboardApi.js';

const SUMMARY = {
  cards: {
    departmentsCount: 2,
    locationsCount: 4,
    personnelCount: 8,
    tabletsCount: 4,
    onlineTabletsCount: 1,
    offlineTabletsCount: 3,
    activeSurveysCount: 2,
    feedbackToday: 0,
    totalFeedback: 10,
    averageRating: 3.7,
  },
  charts: {
    feedbackTrend: [
      { date: '2026-08-01', count: 0 },
      { date: '2026-08-02', count: 2 },
    ],
    feedbackByDepartment: [
      { departmentId: 'd1', departmentName: 'Registrar', count: 8 },
      { departmentId: 'd2', departmentName: 'Library', count: 2 },
    ],
    feedbackBySurvey: [
      { surveyId: 'sv1', surveyTitle: 'General Service Feedback', count: 6 },
      { surveyId: 'sv2', surveyTitle: 'Registrar Office Feedback', count: 4 },
    ],
    feedbackByMonth: [
      { month: '2026-07', count: 6 },
      { month: '2026-08', count: 4 },
    ],
    tabletStatusDistribution: { online: 1, offline: 3, inactive: 0 },
    surveyStatusDistribution: { draft: 1, published: 2, archived: 0 },
  },
  recentFeedback: [
    {
      _id: 'f1',
      referenceCode: 'FB-2026-000010',
      surveyId: 'sv2',
      departmentId: 'd1',
      submittedAt: '2026-08-05T16:00:00.000Z',
    },
    {
      _id: 'f2',
      referenceCode: 'FB-2026-000009',
      surveyId: 'sv2',
      departmentId: 'd1',
      submittedAt: '2026-08-03T10:10:00.000Z',
    },
  ],
  satisfactionKpi: {
    target: 4.2,
    actual: 3.7,
    variance: -0.5,
    status: 'below_target',
    trend: { direction: 'down', previousActual: 3.9 },
  },
};

function mockAsRole(role) {
  const isGlobalRole = role === 'super_admin' || role === 'senior_leadership';
  useAuth.mockReturnValue({ user: { role, departmentId: isGlobalRole ? null : 'd1' } });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('DashboardPage', () => {
  it('renders all ten summary cards with values from the API', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);

    expect(await screen.findByText('Total Departments')).toBeInTheDocument();
    expect(screen.getByText('Total Locations')).toBeInTheDocument();
    expect(screen.getByText('Total Personnel')).toBeInTheDocument();
    expect(screen.getByText('Total Tablets')).toBeInTheDocument();
    expect(screen.getByText('Online Tablets')).toBeInTheDocument();
    expect(screen.getByText('Offline Tablets')).toBeInTheDocument();
    expect(screen.getByText('Active Surveys')).toBeInTheDocument();
    expect(screen.getByText('Feedback Today')).toBeInTheDocument();
    expect(screen.getByText('Total Feedback')).toBeInTheDocument();
    expect(screen.getByText('Average Rating')).toBeInTheDocument();

    expect(screen.getByText('10')).toBeInTheDocument(); // Total Feedback
    expect(screen.getByText('3.7')).toBeInTheDocument(); // Average Rating
  });

  it('does not render a Pending Issues card (no backing data model field)', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);
    await screen.findByText('Total Departments');

    expect(screen.queryByText(/pending issues/i)).not.toBeInTheDocument();
  });

  it('shows "No data yet" for average rating when null', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({
      data: { data: { ...SUMMARY, cards: { ...SUMMARY.cards, averageRating: null } } },
    });

    render(<DashboardPage />);

    expect(await screen.findByText('No data yet')).toBeInTheDocument();
  });

  it('shows the Satisfaction KPI section with Actual/Target/Variance/Status from the API (V2.8)', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);

    expect(await screen.findByText('Satisfaction KPI')).toBeInTheDocument();
    expect(screen.getByText('Actual')).toBeInTheDocument();
    expect(screen.getByText('Target')).toBeInTheDocument();
    expect(screen.getByText('Variance')).toBeInTheDocument();
    expect(screen.getByText('4.20')).toBeInTheDocument();
    expect(screen.getByText('-0.50')).toBeInTheDocument();
    expect(screen.getByText('Below Target')).toBeInTheDocument();
  });

  it('shows the Feedback by Department chart section for Super Admin', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);

    expect(await screen.findByText('Feedback by Department')).toBeInTheDocument();
  });

  it('hides the Feedback by Department chart for a Department Head', async () => {
    mockAsRole('department_head');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);
    await screen.findByText('Total Departments');

    expect(screen.queryByText('Feedback by Department')).not.toBeInTheDocument();
  });

  // V2.1.1 (Issue 4): Monthly Feedback Breakdown sits between Feedback by
  // Department and Recent Activity, and — unlike Feedback by Department —
  // is visible to every role (department-scoped roles get their own
  // department's monthly volume, not a cross-department comparison).
  it('shows Monthly Feedback Breakdown between Feedback by Department and Recent Activity, for Super Admin', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);
    await screen.findByText('Total Departments');

    expect(screen.getByText('Monthly Feedback Breakdown')).toBeInTheDocument();

    const headings = screen.getAllByText(
      /^(Feedback by Department|Monthly Feedback Breakdown|Recent Activity)$/,
    );
    expect(headings.map((el) => el.textContent)).toEqual([
      'Feedback by Department',
      'Monthly Feedback Breakdown',
      'Recent Activity',
    ]);
  });

  it('shows Monthly Feedback Breakdown for a Department Head too (department-scoped, not Super-Admin-only)', async () => {
    mockAsRole('department_head');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);
    await screen.findByText('Total Departments');

    expect(screen.queryByText('Feedback by Department')).not.toBeInTheDocument();
    expect(screen.getByText('Monthly Feedback Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Feedback volume by month for your department.')).toBeInTheDocument();
  });

  it('shows an empty state for Monthly Feedback Breakdown when there is no feedback yet', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({
      data: { data: { ...SUMMARY, charts: { ...SUMMARY.charts, feedbackByMonth: [] } } },
    });

    render(<DashboardPage />);
    await screen.findByText('Total Departments');

    expect(screen.getByText('Monthly feedback volume will appear once sessions are submitted.')).toBeInTheDocument();
  });

  it('renders the recent feedback table with resolved survey/department names, most recent first', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);

    expect(await screen.findByText('FB-2026-000010')).toBeInTheDocument();
    expect(screen.getByText('FB-2026-000009')).toBeInTheDocument();
    expect(screen.getAllByText('Registrar Office Feedback')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Registrar').length).toBeGreaterThan(0);
  });

  it('has no edit controls anywhere on the page (read-only)', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);
    await screen.findByText('Total Departments');

    expect(screen.queryByRole('button', { name: /^edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^delete/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /view details/i })).not.toBeInTheDocument();
  });

  it('renders an error state with a retry action when the request fails', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockRejectedValue(new Error('Network error'));

    render(<DashboardPage />);

    expect(await screen.findByText(/unable to load the dashboard/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('re-fetches with the selected trend range when changed', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    const user = userEvent.setup();
    render(<DashboardPage />);
    await screen.findByText('Total Departments');

    await user.selectOptions(screen.getByLabelText(/trend range/i), '30');

    await waitFor(() =>
      expect(fetchDashboardSummary).toHaveBeenLastCalledWith(expect.objectContaining({ days: 30 })),
    );
  });

  // V2.2: role-aware dashboard selection.
  it('renders SeniorLeadershipDashboard instead of the operational summary for senior_leadership', async () => {
    mockAsRole('senior_leadership');
    fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });

    render(<DashboardPage />);

    expect(await screen.findByText('Senior Leadership Dashboard Stub')).toBeInTheDocument();
    expect(screen.queryByText('Total Departments')).not.toBeInTheDocument();
    expect(fetchDashboardSummary).not.toHaveBeenCalled();
  });

  it('shows an empty state for recent activity when there is no feedback yet', async () => {
    mockAsRole('super_admin');
    fetchDashboardSummary.mockResolvedValue({
      data: { data: { ...SUMMARY, recentFeedback: [] } },
    });

    render(<DashboardPage />);

    expect(await screen.findByText(/recent feedback sessions will appear here/i)).toBeInTheDocument();
  });
});
