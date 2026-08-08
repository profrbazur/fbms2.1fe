import { useCallback, useEffect, useState } from 'react';
import { fetchLocations } from '../api/locationsApi.js';

/**
 * Powers the location filter and the Tablet form's location select.
 * `departmentId` is optional — when supplied (Super Admin narrowing by
 * department), only that department's active locations are returned;
 * when omitted, the backend still scopes Department Head/Personnel to
 * their own department automatically (see docs/API_CONTRACT.md).
 */
export function useLocations(departmentId) {
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(() => {
    const params = { isActive: 'true', limit: 100 };
    if (departmentId) params.departmentId = departmentId;

    return fetchLocations(params)
      .then((response) => setLocations(response.data.data.locations))
      .catch(() => setLocations([]))
      .finally(() => setIsLoading(false));
  }, [departmentId]);

  useEffect(() => {
    load();
  }, [load]);

  return { locations, isLoading, reload: load };
}
