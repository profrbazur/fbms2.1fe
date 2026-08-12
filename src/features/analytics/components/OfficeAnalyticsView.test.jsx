import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import OfficeAnalyticsView from './OfficeAnalyticsView.jsx';

vi.mock('../api/analyticsApi.js', () => ({ fetchAdvancedAnalytics: vi.fn() }));

import { fetchAdvancedAnalytics } from '../api/analyticsApi.js';

const OFFICE_DATA = {
  departmentId: 'lib1',
  departmentName: 'Library',
  serviceQuality: { courtesy: 3.5, clarity: 4, waitingTime: 4.5, overall: 4 },
  buildingComparison: [{ buildingId: 'b1', buildingName: 'The Atrium@Benilde', count: 1, averageRating: 4.25 }],
  windowComparison: [{ locationId: 'l1', locationName: 'Library Circulation Desk', departmentId: 'lib1', departmentName: 'Library', count: 1, averageRating: 4.25 }],
  staffPerformance: [{ personnelId: 's1', personnelName: 'Joshua Fernandez', departmentId: 'lib1', count: 1, averageRating: 4.25 }],
  staffServiceQuality: [{ personnelId: 's1', personnelName: 'Joshua Fernandez', departmentId: 'lib1', courtesy: 3, clarity: 4, waitingTime: 5, overall: 4 }],
  feedbackByServiceType: [{ serviceTypeId: 'st1', serviceTypeName: 'Borrowing / Returning', departmentId: 'lib1', count: 1, averageRating: 4.25 }],
  serviceQualityByServiceType: [],
  feedbackByRespondentType: [{ respondentType: 'student', respondentTypeLabel: 'Student', count: 1, averageRating: 4.25 }],
  serviceQualityByRespondentType: [],
  trend: [{ date: '2026-07-25', count: 1 }],
  recentComments: [
    { feedbackSessionId: 'f4', referenceCode: 'FB-2026-000004', questionText: 'Do you have any additional comments?', answer: 'The library staff were excellent.', submittedAt: '2026-07-25T14:20:00.000Z' },
  ],
  lowRatingPatterns: { lowRatingCount: 0, totalRatingCount: 8, lowRatingPercentage: 0, byLocation: [] },
};

const RESPONSE = {
  roleView: 'office',
  filters: { departmentId: 'lib1', buildingId: null, dateFrom: null, dateTo: null },
  data: OFFICE_DATA,
  insights: [{ type: 'best_category', label: 'Waiting Time is the strongest service quality dimension (4.50).', value: {} }],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('OfficeAnalyticsView', () => {
  it("renders the department's own analytics sections", async () => {
    fetchAdvancedAnalytics.mockResolvedValue({ data: { data: RESPONSE } });

    render(<OfficeAnalyticsView />);

    expect(await screen.findByText('Operational analytics for Library. Read-only.')).toBeInTheDocument();
    expect(screen.getByText('Joshua Fernandez')).toBeInTheDocument();
    expect(screen.getByText('The library staff were excellent.')).toBeInTheDocument();
    expect(screen.getByText('The Atrium@Benilde')).toBeInTheDocument();
    expect(screen.getByText('Waiting Time is the strongest service quality dimension (4.50).')).toBeInTheDocument();
  });

  it('shows a recurring low-rating pattern when byLocation has rows', async () => {
    fetchAdvancedAnalytics.mockResolvedValue({
      data: {
        data: {
          ...RESPONSE,
          data: { ...OFFICE_DATA, lowRatingPatterns: { lowRatingCount: 3, totalRatingCount: 10, lowRatingPercentage: 30, byLocation: [{ locationId: 'l1', locationName: 'Library Circulation Desk', lowRatingCount: 3 }] } },
        },
      },
    });

    render(<OfficeAnalyticsView />);

    await screen.findByText('Operational analytics for Library. Read-only.');
    expect(screen.getAllByText('Library Circulation Desk').length).toBeGreaterThan(0);
    expect(screen.queryByText('No recurring low-rating pattern')).not.toBeInTheDocument();
  });

  it('renders an error state with retry when the request fails', async () => {
    fetchAdvancedAnalytics.mockRejectedValue(new Error('Network error'));

    render(<OfficeAnalyticsView />);

    expect(await screen.findByText(/unable to load analytics/i)).toBeInTheDocument();
  });
});
