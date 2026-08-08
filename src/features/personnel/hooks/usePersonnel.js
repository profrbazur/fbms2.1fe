import { useCallback, useEffect, useState } from 'react';
import { fetchPersonnelList } from '../api/personnelApi.js';
import { PERSONNEL_PAGE_SIZE } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: PERSONNEL_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { departmentId?, isActive?, search? } — departmentId/isActive
 * are only meaningful for Super Admin; the backend always restricts
 * Department Head/Personnel to their own department regardless of what
 * is sent (see docs/API_CONTRACT.md).
 */
export function usePersonnel(filters = {}) {
  const [personnel, setPersonnel] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { departmentId, isActive, search } = filters;
  const filterKey = `${departmentId ?? ''}|${isActive ?? ''}|${search ?? ''}`;

  // "Adjusting state when a prop changes" (React docs pattern): reset to
  // page 1 during render when the filter combination changes, instead
  // of in an effect — avoids a synchronous setState-in-effect and the
  // extra render an effect-based reset would cause.
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const load = useCallback(() => {
    const params = { page, limit: PERSONNEL_PAGE_SIZE };
    if (departmentId) params.departmentId = departmentId;
    if (isActive) params.isActive = isActive;
    if (search) params.search = search;

    return fetchPersonnelList(params)
      .then((response) => {
        setPersonnel(response.data.data.personnel);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [page, departmentId, isActive, search]);

  useEffect(() => {
    load();
  }, [load]);

  return { personnel, pagination, page, setPage, isLoading, error, reload: load };
}
