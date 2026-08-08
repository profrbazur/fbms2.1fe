import { useCallback, useEffect, useState } from 'react';
import { fetchOrganizationSettings } from '../api/organizationApi.js';

export function useOrganizationSettings() {
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Promise-chained (not async/await) so no setState call happens
  // synchronously within the effect's call stack — every setState here
  // runs inside a .then/.catch/.finally callback, matching
  // AuthContext.jsx's compliant fetch-on-mount pattern.
  const load = useCallback(
    () =>
      fetchOrganizationSettings()
        .then((response) => {
          setSettings(response.data.data.settings);
          setError(null);
        })
        .catch((loadError) => setError(loadError))
        .finally(() => setIsLoading(false)),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  return { settings, isLoading, error, reload: load, setSettings };
}
