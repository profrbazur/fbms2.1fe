import { useCallback, useEffect, useState } from 'react';
import { fetchLocations } from '../api/locationsApi.js';

/**
 * Powers the Survey Details Location select when Location-scoped
 * assignment is chosen. `departmentId` narrows the list to that
 * department's active locations; omitted entirely when no department
 * is yet selected (see SurveyDrawer.jsx).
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
