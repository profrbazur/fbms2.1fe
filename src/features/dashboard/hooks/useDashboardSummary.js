import { useCallback, useEffect, useState } from 'react';
import { fetchDashboardSummary } from '../api/dashboardApi.js';

const INITIAL_STATE = {
  cards: {
    departmentsCount: 0,
    locationsCount: 0,
    personnelCount: 0,
    tabletsCount: 0,
    onlineTabletsCount: 0,
    offlineTabletsCount: 0,
    activeSurveysCount: 0,
    feedbackToday: 0,
    totalFeedback: 0,
    averageRating: null,
  },
  charts: {
    feedbackTrend: [],
    feedbackByDepartment: [],
    feedbackBySurvey: [],
    feedbackByMonth: [],
    tabletStatusDistribution: { online: 0, offline: 0, inactive: 0 },
    surveyStatusDistribution: { draft: 0, published: 0, archived: 0 },
  },
  recentFeedback: [],
  satisfactionKpi: {
    target: null,
    actual: null,
    variance: null,
    status: 'no_data',
    trend: { direction: null, previousActual: null },
  },
};

/**
 * No polling — unlike Live Monitoring (P6.2), this phase's instructions
 * describe an "operational summary" with no real-time requirement, so a
 * plain fetch-on-mount (plus `reload`/the `days` toggle re-fetching) is
 * the correct scope, not a second polling loop.
 */
export function useDashboardSummary(days) {
  const [data, setData] = useState(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    return fetchDashboardSummary({ days })
      .then((response) => {
        setData(response.data.data);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...data, isLoading, error, reload: load };
}
