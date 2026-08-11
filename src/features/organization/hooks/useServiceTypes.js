import { useCallback, useEffect, useState } from 'react';
import { fetchServiceTypes } from '../api/serviceTypesApi.js';
import { SERVICE_TYPES_PAGE_SIZE } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: SERVICE_TYPES_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { departmentId?, isActive?, search? } — departmentId/isActive
 * are only meaningful for Super Admin/Senior Leadership; the backend
 * always restricts Department Head/Personnel to their own active-only
 * service types regardless of what is sent (see docs/API_CONTRACT.md).
 * Mirrors useLocations.js exactly.
 */
export function useServiceTypes(filters = {}) {
  const [serviceTypes, setServiceTypes] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { departmentId, isActive, search } = filters;
  const filterKey = `${departmentId ?? ''}|${isActive ?? ''}|${search ?? ''}`;

  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const load = useCallback(() => {
    const params = { page, limit: SERVICE_TYPES_PAGE_SIZE };
    if (departmentId) params.departmentId = departmentId;
    if (isActive) params.isActive = isActive;
    if (search) params.search = search;

    return fetchServiceTypes(params)
      .then((response) => {
        setServiceTypes(response.data.data.serviceTypes);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [page, departmentId, isActive, search]);

  useEffect(() => {
    load();
  }, [load]);

  return { serviceTypes, pagination, page, setPage, isLoading, error, reload: load };
}
