import { useCallback, useEffect, useState } from 'react';
import { fetchFeedbackList } from '../api/feedbackApi.js';
import { FEEDBACK_PAGE_SIZE } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: FEEDBACK_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { departmentId?, locationId?, surveyId?, dateFrom?, dateTo?, search? }.
 * Mirrors useSurveys.js's shape (page-reset-on-filter-change pattern
 * included) — the backend performs all real filtering/authorization;
 * this hook only manages request params and pagination state.
 */
export function useFeedbackSessions(filters = {}) {
  const [feedbackSessions, setFeedbackSessions] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { departmentId, locationId, surveyId, dateFrom, dateTo, search } = filters;
  const filterKey = `${departmentId ?? ''}|${locationId ?? ''}|${surveyId ?? ''}|${dateFrom ?? ''}|${dateTo ?? ''}|${search ?? ''}`;

  // "Adjusting state when a prop changes" (React docs pattern) — same
  // approach used by useSurveys.js/usePersonnel.js/useTablets.js.
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const load = useCallback(() => {
    const params = { page, limit: FEEDBACK_PAGE_SIZE };
    if (departmentId) params.departmentId = departmentId;
    if (locationId) params.locationId = locationId;
    if (surveyId) params.surveyId = surveyId;
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    if (search) params.search = search;

    return fetchFeedbackList(params)
      .then((response) => {
        setFeedbackSessions(response.data.data.feedbackSessions);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [page, departmentId, locationId, surveyId, dateFrom, dateTo, search]);

  useEffect(() => {
    load();
  }, [load]);

  return { feedbackSessions, pagination, page, setPage, isLoading, error, reload: load };
}
