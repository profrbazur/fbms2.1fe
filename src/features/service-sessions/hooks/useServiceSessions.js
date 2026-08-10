import { useCallback, useEffect, useState } from 'react';
import { fetchServiceSessionsList } from '../api/serviceSessionsApi.js';
import { SERVICE_SESSIONS_PAGE_SIZE } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: SERVICE_SESSIONS_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { departmentId?, tabletId?, status?, search? } — departmentId
 * is only meaningful for Super Admin/Senior Leadership; the backend
 * always restricts Department Head/Personnel to their own department
 * regardless of what is sent (see backend/docs/v2/
 * V2_4_STAFF_PIN_SERVICE_SESSION.md).
 */
export function useServiceSessions(filters = {}) {
  const [serviceSessions, setServiceSessions] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { departmentId, tabletId, status } = filters;
  const filterKey = `${departmentId ?? ''}|${tabletId ?? ''}|${status ?? ''}`;

  // "Adjusting state when a prop changes" — reset to page 1 during render
  // when the filter combination changes, matching tablets/personnel's own
  // list-hook idiom.
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const load = useCallback(() => {
    const params = { page, limit: SERVICE_SESSIONS_PAGE_SIZE };
    if (departmentId) params.departmentId = departmentId;
    if (tabletId) params.tabletId = tabletId;
    if (status) params.status = status;

    return fetchServiceSessionsList(params)
      .then((response) => {
        setServiceSessions(response.data.data.serviceSessions);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [page, departmentId, tabletId, status]);

  useEffect(() => {
    load();
  }, [load]);

  return { serviceSessions, pagination, page, setPage, isLoading, error, reload: load };
}
