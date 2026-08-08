import { useCallback, useEffect, useState } from 'react';
import { fetchDepartments } from '../api/departmentsApi.js';

/**
 * statusFilter: '' | 'true' | 'false' — passed straight through as the
 * isActive query param (only meaningful for Super Admin; the backend
 * ignores it for Department Head/Personnel and always scopes to their
 * own department, per docs/API_CONTRACT.md).
 */
export function useDepartments(statusFilter = '') {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    const params = {};
    if (statusFilter) params.isActive = statusFilter;

    return fetchDepartments(params)
      .then((response) => {
        setDepartments(response.data.data.departments);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  return { departments, isLoading, error, reload: load };
}
