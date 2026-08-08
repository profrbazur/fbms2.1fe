import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchMonitoredTablets } from '../api/liveMonitoringApi.js';
import { LIVE_MONITORING_PAGE_SIZE, LIVE_MONITORING_POLL_INTERVAL_MS } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: LIVE_MONITORING_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { departmentId?, locationId?, status?, surveyId?, search?,
 * dateFrom?, dateTo?, sortBy?, sortDir? }. Mirrors useFeedbackSessions.js/
 * useTablets.js's shape (page-reset-on-filter-change pattern included),
 * plus polling on LIVE_MONITORING_POLL_INTERVAL_MS (Version 1's approved
 * "polling only" real-time strategy) — a poll silently refreshes the
 * current page/filters rather than resetting to page 1.
 */
export function useMonitoredTablets(filters = {}) {
  const [tablets, setTablets] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasLoadedOnce = useRef(false);

  const { departmentId, locationId, status, surveyId, search, dateFrom, dateTo, sortBy, sortDir } = filters;
  const filterKey = [departmentId, locationId, status, surveyId, search, dateFrom, dateTo, sortBy, sortDir]
    .map((value) => value ?? '')
    .join('|');

  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const load = useCallback(() => {
    const params = { page, limit: LIVE_MONITORING_PAGE_SIZE };
    if (departmentId) params.departmentId = departmentId;
    if (locationId) params.locationId = locationId;
    if (status) params.status = status;
    if (surveyId) params.surveyId = surveyId;
    if (search) params.search = search;
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    if (sortBy) params.sortBy = sortBy;
    if (sortDir) params.sortDir = sortDir;

    return fetchMonitoredTablets(params)
      .then((response) => {
        setTablets(response.data.data.tablets);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => {
        hasLoadedOnce.current = true;
        setIsLoading(false);
      });
  }, [page, departmentId, locationId, status, surveyId, search, dateFrom, dateTo, sortBy, sortDir]);

  useEffect(() => {
    if (!hasLoadedOnce.current) setIsLoading(true);
    load();
    const intervalId = setInterval(load, LIVE_MONITORING_POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [load]);

  return { tablets, pagination, page, setPage, isLoading, error, reload: load };
}
