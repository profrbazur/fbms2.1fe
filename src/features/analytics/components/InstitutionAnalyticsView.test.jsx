import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import InstitutionAnalyticsView from './InstitutionAnalyticsView.jsx';

vi.mock('../api/analyticsApi.js', () => ({ fetchAdvancedAnalytics: vi.fn() }));
vi.mock('../../reports/api/departmentsApi.js', () => ({ fetchDepartments: vi.fn() }));

import { fetchAdvancedAnalytics } from '../api/analyticsApi.js';
import { fetchDepartments } from '../../reports/api/departmentsApi.js';

const INSTITUTION_DATA = {
  officeRanking: [
    { departmentId: 'lib1', departmentName: 'Library', count: 2, averageRating: 4, rank: 1 },
    { departmentId: 'reg1', departmentName: 'Registrar', count: 8, averageRating: 3.63, rank: 2 },
  ],
  buildingPerformance: [{ buildingId: 'b1', buildingName: 'Taft Campus', count: 1, averageRating: 5 }],
  locationPerformance: [{ locationId: 'l1', locationName: 'Registrar Main Counter', departmentId: 'reg1', departmentName: 'Registrar', count: 4, averageRating: 3.5 }],
  serviceQualityHeatmap: [{ departmentId: 'reg1', departmentName: 'Registrar', courtesy: 4.67, clarity: 4.33, waitingTime: 3, overall: 4 }],
  monthlyTrend: [{ month: '2026-08', count: 5 }],
  ratingDistribution: [1, 2, 3, 4, 5].map((rating) => ({ rating, count: rating, percentage: 10 })),
  feedbackByServiceType: [],
  serviceQualityByServiceType: [],
  feedbackByRespondentType: [],
  serviceQualityByRespondentType: [],
  satisfactionKpi: { target: 4.2, actual: 3.8, variance: -0.4, status: 'below_target', trend: { direction: 'down', previousActual: 4 } },
  peakHours: {
    byHour: Array.from({ length: 24 }, (_, hour) => ({ hour, count: hour === 11 ? 2 : 0 })),
    byDayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => ({ day, count: day === 'Monday' ? 2 : 0 })),
    busiestHour: 11,
    busiestDayOfWeek: 'Monday',
  },
  periodComparison: { current: { averageRating: 4, feedbackCount: 3 }, previous: { averageRating: 3.5, feedbackCount: 2 }, percentageChange: 50, ratingDelta: 0.5 },
};

const RESPONSE = {
  roleView: 'institution',
  filters: { departmentId: null, buildingId: null, dateFrom: null, dateTo: null },
  data: INSTITUTION_DATA,
  insights: [{ type: 'highest_feedback_month', label: 'August 2026 had the highest feedback volume (5 responses).', value: {} }],
};

beforeEach(() => {
  vi.clearAllMocks();
  fetchDepartments.mockResolvedValue({ data: { data: { departments: [{ _id: 'reg1', name: 'Registrar' }, { _id: 'lib1', name: 'Library' }] } } });
});

describe('InstitutionAnalyticsView', () => {
  it('renders institution-wide sections including Office Ranking and Building Performance', async () => {
    fetchAdvancedAnalytics.mockResolvedValue({ data: { data: RESPONSE } });

    render(<InstitutionAnalyticsView />);

    expect(await screen.findByText('Advanced Analytics')).toBeInTheDocument();
    expect(screen.getAllByText('Library').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Registrar').length).toBeGreaterThan(0);
    expect(screen.getByText('Taft Campus')).toBeInTheDocument();
    expect(screen.getByText('August 2026 had the highest feedback volume (5 responses).')).toBeInTheDocument();
  });

  it('shows peak hours busiest hour/day summary', async () => {
    fetchAdvancedAnalytics.mockResolvedValue({ data: { data: RESPONSE } });

    render(<InstitutionAnalyticsView />);

    expect(await screen.findByText(/11am/)).toBeInTheDocument();
    expect(screen.getByText(/Monday/)).toBeInTheDocument();
  });

  it('renders an error state with retry when the request fails', async () => {
    fetchAdvancedAnalytics.mockRejectedValue(new Error('Network error'));

    render(<InstitutionAnalyticsView />);

    expect(await screen.findByText(/unable to load analytics/i)).toBeInTheDocument();
  });
});
