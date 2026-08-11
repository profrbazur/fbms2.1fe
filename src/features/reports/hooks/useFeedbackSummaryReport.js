import { useCallback, useEffect, useState } from 'react';
import { fetchFeedbackSummaryReport } from '../api/reportsApi.js';

const INITIAL_STATE = {
  filters: { dateFrom: null, dateTo: null, departmentId: null, locationId: null, surveyId: null },
  summary: {
    totalFeedback: 0,
    averageRating: null,
    feedbackToday: 0,
    feedbackThisWeek: 0,
    feedbackThisMonth: 0,
    activeSurveysCount: 0,
    activeTabletsCount: 0,
    departmentsRepresented: 0,
  },
  feedbackTrend: [],
  ratingDistribution: [1, 2, 3, 4, 5].map((rating) => ({ rating, count: 0, percentage: 0 })),
  feedbackByDepartment: [],
  feedbackBySurvey: [],
  feedbackByLocation: [],
  feedbackByServiceType: [],
  feedbackByRespondentType: [],
  feedbackByServiceTypeAndRespondentType: [],
  surveyPerformance: [],
  tabletContribution: [],
  serviceQuality: {
    courtesy: null,
    clarity: null,
    waitingTime: null,
    overall: null,
    byDepartment: [],
    byServiceType: [],
    byRespondentType: [],
  },
  satisfactionKpi: {
    target: null,
    actual: null,
    variance: null,
    status: 'no_data',
    trend: { direction: null, previousActual: null },
  },
};

/**
 * Fetches the single consolidated `GET /api/v1/reports/feedback-summary`
 * response. Every filter (date range, department, location, survey, trend
 * range) is a dependency — changing any of them triggers a re-fetch, per
 * this phase's "date-range changes trigger reload" / "filter changes
 * trigger reload" requirements. No polling — this is a report, not a
 * real-time operational view (Live Monitoring's own distinction).
 */
export function useFeedbackSummaryReport({ dateFrom, dateTo, departmentId, locationId, surveyId, trendDays } = {}) {
  const [data, setData] = useState(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    return fetchFeedbackSummaryReport({ dateFrom, dateTo, departmentId, locationId, surveyId, trendDays })
      .then((response) => {
        setData(response.data.data);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [dateFrom, dateTo, departmentId, locationId, surveyId, trendDays]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...data, isLoading, error, reload: load };
}
