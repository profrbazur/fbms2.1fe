import { useCallback, useEffect, useState } from 'react';
import { fetchSettings } from '../api/settingsApi.js';

/**
 * Mirrors features/organization/hooks/useOrganizationSettings.js's exact
 * shape (promise-chained, not async/await, so no setState call happens
 * synchronously within the effect's call stack). `setSettings` is
 * exposed so a successful PATCH/logo-upload response can update local
 * state directly without a second round trip.
 */
export function useSettings() {
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(
    () =>
      fetchSettings()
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
