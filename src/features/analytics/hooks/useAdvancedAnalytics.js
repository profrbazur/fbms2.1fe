import { useCallback, useEffect, useState } from 'react';
import { fetchAdvancedAnalytics } from '../api/analyticsApi.js';

const INITIAL_STATE = {
  roleView: null,
  filters: { departmentId: null, buildingId: null, dateFrom: null, dateTo: null },
  data: {},
  insights: [],
};

/**
 * Fetches the single consolidated `GET /api/v1/analytics/advanced`
 * response (V2.9). `data`'s shape depends entirely on `roleView` — each
 * role-specific view component (InstitutionAnalyticsView/
 * OfficeAnalyticsView/PersonalAnalyticsView) destructures only the fields
 * it needs, defaulting each to an empty array/null the same way every
 * existing Reports component already does, so no full default shape needs
 * to be pre-declared here for tiers that aren't the current user's.
 * Every filter is a dependency — matches useFeedbackSummaryReport's own
 * "any filter change triggers a re-fetch" convention.
 */
export function useAdvancedAnalytics({ departmentId, buildingId, dateFrom, dateTo, trendDays } = {}) {
  const [state, setState] = useState(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    return fetchAdvancedAnalytics({ departmentId, buildingId, dateFrom, dateTo, trendDays })
      .then((response) => {
        setState(response.data.data);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [departmentId, buildingId, dateFrom, dateTo, trendDays]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, isLoading, error, reload: load };
}
