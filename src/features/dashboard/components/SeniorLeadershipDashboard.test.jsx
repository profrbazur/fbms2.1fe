import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import SeniorLeadershipDashboard from './SeniorLeadershipDashboard.jsx';

vi.mock('../api/dashboardApi.js', () => ({ fetchDashboardSummary: vi.fn() }));
vi.mock('../../reports/api/reportsApi.js', () => ({ fetchFeedbackSummaryReport: vi.fn() }));
vi.mock('../../live-monitoring/api/liveMonitoringApi.js', () => ({ fetchLiveMonitoringSummary: vi.fn() }));

import { fetchDashboardSummary } from '../api/dashboardApi.js';
import { fetchFeedbackSummaryReport } from '../../reports/api/reportsApi.js';
import { fetchLiveMonitoringSummary } from '../../live-monitoring/api/liveMonitoringApi.js';

const SUMMARY = {
  cards: {
    departmentsCount: 2,
    locationsCount: 4,
    personnelCount: 8,
    tabletsCount: 4,
    onlineTabletsCount: 1,
    offlineTabletsCount: 3,
    activeSurveysCount: 2,
    feedbackToday: 1,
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
    feedbackBySurvey: [{ surveyId: 'sv2', surveyTitle: 'Registrar Office Feedback', count: 4 }],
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
  ],
  // V2.8 — deliberately distinct from serviceQuality's 4.17/4.21/3.83/4.07 below.
  satisfactionKpi: {
    target: 4.3,
    actual: 3.95,
    variance: -0.35,
    status: 'below_target',
    trend: { direction: 'down', previousActual: 4.05 },
  },
};

const REPORT = {
  filters: { dateFrom: null, dateTo: null, departmentId: null, locationId: null, surveyId: null },
  summary: {
    totalFeedback: 10,
    averageRating: 3.7,
    feedbackToday: 1,
    feedbackThisWeek: 5,
    feedbackThisMonth: 10,
    activeSurveysCount: 2,
    activeTabletsCount: 4,
    departmentsRepresented: 2,
  },
  feedbackTrend: [],
  ratingDistribution: [
    { rating: 1, count: 1, percentage: 10 },
    { rating: 2, count: 0, percentage: 0 },
    { rating: 3, count: 2, percentage: 20 },
    { rating: 4, count: 3, percentage: 30 },
    { rating: 5, count: 4, percentage: 40 },
  ],
  feedbackByDepartment: [],
  feedbackBySurvey: [],
  feedbackByLocation: [],
  surveyPerformance: [],
  tabletContribution: [],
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
  },
};

const LIVE_SUMMARY = {
  onlineCount: 3,
  offlineCount: 1,
  inactiveCount: 0,
  feedbackToday: 1,
  activeSurveysCount: 2,
  departmentsCount: 2,
  locationsCount: 4,
};

beforeEach(() => {
  vi.clearAllMocks();
  fetchDashboardSummary.mockResolvedValue({ data: { data: SUMMARY } });
  fetchFeedbackSummaryReport.mockResolvedValue({ data: { data: REPORT } });
  fetchLiveMonitoringSummary.mockResolvedValue({ data: { data: { summary: LIVE_SUMMARY } } });
});

describe('SeniorLeadershipDashboard', () => {
  it('renders the Senior Leadership page title and read-only description', async () => {
    render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText('Senior Leadership Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Institution-wide executive overview. Read-only.')).toBeInTheDocument();
  });

  it('shows institution-wide Total Feedback and Average Satisfaction cards from the dashboard summary', async () => {
    render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText('Total Feedback')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('Institution-wide Average Satisfaction')).toBeInTheDocument();
    expect(screen.getByText('3.7')).toBeInTheDocument();
  });

  it('never labels feedback volume as "Response Rate"', async () => {
    render(<SeniorLeadershipDashboard />);
    await screen.findByText('Total Feedback');

    expect(screen.queryByText(/response rate/i)).not.toBeInTheDocument();
  });

  it('shows a Rating Distribution section sourced from the Reports endpoint', async () => {
    render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText('Rating Distribution')).toBeInTheDocument();
    expect(fetchFeedbackSummaryReport).toHaveBeenCalled();
  });

  it('shows a Department/Office ranking table sorted by feedback volume descending', async () => {
    const { container } = render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText('Department / Office Ranking')).toBeInTheDocument();
    // Scoped to the ranking table specifically — Recent Activity below it
    // renders its own <table>, and both list "Registrar" text.
    const rankingTable = container.querySelectorAll('table')[0];
    const rows = within(rankingTable).getAllByRole('row');
    // header + Registrar (8) + Library (2)
    expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveTextContent('Registrar');
    expect(rows[2]).toHaveTextContent('Library');
  });

  it('shows a Live Monitoring summary sourced from the Live Monitoring endpoint', async () => {
    render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText('Live Monitoring Summary')).toBeInTheDocument();
    expect(fetchLiveMonitoringSummary).toHaveBeenCalled();
  });

  it('shows the Department/Office comparison chart section unconditionally (no Super-Admin-only gating)', async () => {
    render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText('Department / Office Comparison')).toBeInTheDocument();
  });

  it('shows institution-wide Service Quality (Courtesy/Clarity/Waiting Time/Overall) and the Office heatmap', async () => {
    const { container } = render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText('Service Quality')).toBeInTheDocument();
    // "Courtesy"/"Clarity"/"Waiting Time" each appear twice — once as a
    // summary StatCard label, once as a heatmap column header.
    expect(screen.getAllByText('Courtesy').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Clarity').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Waiting Time').length).toBeGreaterThan(0);
    expect(screen.getByText('4.17')).toBeInTheDocument();

    // "Library"/"Registrar" cells also appear in the separate Department
    // Ranking table above — assert presence, not uniqueness.
    expect(screen.getByText('Office x Service Quality Category')).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: 'Library' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('cell', { name: 'Registrar' }).length).toBeGreaterThan(0);
    // Service Quality itself still never invents Good/Bad labels — only
    // the dedicated Satisfaction KPI section (V2.8, asserted separately
    // below) is allowed to show an Above/Below/On Target status.
    expect(container.innerHTML).not.toMatch(/>Good<|>Bad</);
  });

  it('shows an institution-wide Satisfaction KPI section with Actual/Target/Variance/Status (V2.8)', async () => {
    render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText('Satisfaction KPI')).toBeInTheDocument();
    expect(screen.getByText('4.30')).toBeInTheDocument();
    expect(screen.getByText('3.95')).toBeInTheDocument();
    expect(screen.getByText('-0.35')).toBeInTheDocument();
    expect(screen.getByText('Below Target')).toBeInTheDocument();
  });

  it('has no create/edit/delete controls anywhere on the page (read-only)', async () => {
    render(<SeniorLeadershipDashboard />);
    await screen.findByText('Total Feedback');

    expect(screen.queryByRole('button', { name: /^(add|create|edit|delete|publish|archive|reload)/i })).not.toBeInTheDocument();
  });

  it('renders an error state with retry when the dashboard summary request fails', async () => {
    fetchDashboardSummary.mockRejectedValue(new Error('Network error'));

    render(<SeniorLeadershipDashboard />);

    expect(await screen.findByText(/unable to load the dashboard/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });
});
