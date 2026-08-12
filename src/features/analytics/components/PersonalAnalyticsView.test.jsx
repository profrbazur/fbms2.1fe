import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import PersonalAnalyticsView from './PersonalAnalyticsView.jsx';

vi.mock('../api/analyticsApi.js', () => ({ fetchAdvancedAnalytics: vi.fn() }));

import { fetchAdvancedAnalytics } from '../api/analyticsApi.js';

const PERSONAL_RESPONSE = {
  roleView: 'personal',
  filters: { departmentId: 'd1', buildingId: null, dateFrom: null, dateTo: null },
  data: {
    personnelId: 'p1',
    fullName: 'Andrea Reyes',
    hasAttributionData: true,
    averageRating: 5,
    feedbackCount: 1,
    serviceQuality: { courtesy: null, clarity: null, waitingTime: null, overall: null },
    recentTrend: [{ date: '2026-07-20', count: 1 }],
    recentComments: [
      { feedbackSessionId: 'f1', referenceCode: 'FB-2026-000001', questionText: 'Do you have any additional comments?', answer: 'Great job!', submittedAt: '2026-07-20T09:15:00.000Z' },
    ],
  },
  insights: [{ type: 'recent_rating_trend', label: 'Satisfaction stayed the same over the last 1 responses.', value: {} }],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('PersonalAnalyticsView', () => {
  it('renders own score, feedback count, and comments when linked with attribution data', async () => {
    fetchAdvancedAnalytics.mockResolvedValue({ data: { data: PERSONAL_RESPONSE } });

    render(<PersonalAnalyticsView />);

    expect(await screen.findByText('My Analytics')).toBeInTheDocument();
    expect(screen.getByText('5.00')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Great job!')).toBeInTheDocument();
    expect(screen.getByText('FB-2026-000001')).toBeInTheDocument();
  });

  it('shows a "no linked staff record" empty state when hasAttributionData is false', async () => {
    fetchAdvancedAnalytics.mockResolvedValue({
      data: {
        data: {
          ...PERSONAL_RESPONSE,
          data: { personnelId: null, fullName: null, hasAttributionData: false, averageRating: null, feedbackCount: 0, serviceQuality: { courtesy: null, clarity: null, waitingTime: null, overall: null }, recentTrend: [], recentComments: [] },
          insights: [],
        },
      },
    });

    render(<PersonalAnalyticsView />);

    expect(await screen.findByText('No linked staff record')).toBeInTheDocument();
    expect(screen.queryByText('My Score')).not.toBeInTheDocument();
  });

  it('renders an error state with retry when the request fails', async () => {
    fetchAdvancedAnalytics.mockRejectedValue(new Error('Network error'));

    render(<PersonalAnalyticsView />);

    expect(await screen.findByText(/unable to load analytics/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });
});
