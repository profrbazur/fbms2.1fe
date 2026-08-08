import { useCallback, useEffect, useState } from 'react';
import { fetchTabletsList } from '../api/tabletsApi.js';
import { TABLETS_PAGE_SIZE } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: TABLETS_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { departmentId?, locationId?, isActive?, search? } —
 * departmentId/isActive are only meaningful for Super Admin; the backend
 * always restricts Department Head/Personnel to their own department
 * regardless of what is sent (see docs/API_CONTRACT.md).
 */
export function useTablets(filters = {}) {
  const [tablets, setTablets] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { departmentId, locationId, isActive, search } = filters;
  const filterKey = `${departmentId ?? ''}|${locationId ?? ''}|${isActive ?? ''}|${search ?? ''}`;

  // "Adjusting state when a prop changes" (React docs pattern): reset to
  // page 1 during render when the filter combination changes, instead
  // of in an effect — see the same pattern in personnel/hooks/usePersonnel.js.
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const load = useCallback(() => {
    const params = { page, limit: TABLETS_PAGE_SIZE };
    if (departmentId) params.departmentId = departmentId;
    if (locationId) params.locationId = locationId;
    if (isActive) params.isActive = isActive;
    if (search) params.search = search;

    return fetchTabletsList(params)
      .then((response) => {
        setTablets(response.data.data.tablets);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [page, departmentId, locationId, isActive, search]);

  useEffect(() => {
    load();
  }, [load]);

  return { tablets, pagination, page, setPage, isLoading, error, reload: load };
}
