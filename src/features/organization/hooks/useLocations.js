import { useCallback, useEffect, useState } from 'react';
import { fetchLocations } from '../api/locationsApi.js';
import { LOCATIONS_PAGE_SIZE } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: LOCATIONS_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { departmentId?, buildingId?, isActive?, search? } —
 * departmentId/buildingId/isActive are only meaningful for Super Admin;
 * the backend always restricts Department Head/Personnel to their own
 * active-only locations regardless of what is sent (see
 * docs/API_CONTRACT.md).
 */
export function useLocations(filters = {}) {
  const [locations, setLocations] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { departmentId, buildingId, isActive, search } = filters;
  const filterKey = `${departmentId ?? ''}|${buildingId ?? ''}|${isActive ?? ''}|${search ?? ''}`;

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
    const params = { page, limit: LOCATIONS_PAGE_SIZE };
    if (departmentId) params.departmentId = departmentId;
    if (buildingId) params.buildingId = buildingId;
    if (isActive) params.isActive = isActive;
    if (search) params.search = search;

    return fetchLocations(params)
      .then((response) => {
        setLocations(response.data.data.locations);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [page, departmentId, buildingId, isActive, search]);

  useEffect(() => {
    load();
  }, [load]);

  return { locations, pagination, page, setPage, isLoading, error, reload: load };
}
