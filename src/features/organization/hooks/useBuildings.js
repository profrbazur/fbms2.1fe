import { useCallback, useEffect, useState } from 'react';
import { fetchBuildings } from '../api/buildingsApi.js';

/**
 * statusFilter: '' | 'true' | 'false' — passed straight through as the
 * isActive query param (only meaningful for Super Admin/Senior
 * Leadership; the backend always restricts Department Head/Personnel to
 * active-only buildings, per docs/v2/V2_3_BUILDING_LOCATION.md).
 */
export function useBuildings(statusFilter = '') {
  const [buildings, setBuildings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    const params = {};
    if (statusFilter) params.isActive = statusFilter;

    return fetchBuildings(params)
      .then((response) => {
        setBuildings(response.data.data.buildings);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  return { buildings, isLoading, error, reload: load };
}
