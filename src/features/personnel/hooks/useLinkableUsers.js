import { useCallback, useEffect, useState } from 'react';
import { fetchLinkableUsers } from '../api/personnelApi.js';

/**
 * Fetches the restricted "linkable users" list only while `enabled`
 * (the Personnel form is open) — avoids calling a Super-Admin-only
 * endpoint from a render path a non-admin could ever reach.
 *
 * `isLoading` is derived from `status` during render rather than set
 * synchronously inside the effect, so no setState call happens
 * synchronously within the effect's call stack (every setState here
 * runs inside a .then/.catch callback).
 */
export function useLinkableUsers(enabled) {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  const load = useCallback(
    () =>
      fetchLinkableUsers()
        .then((response) => {
          setUsers(response.data.data.users);
          setStatus('loaded');
          setError(null);
        })
        .catch((loadError) => {
          setError(loadError);
          setStatus('error');
        }),
    [],
  );

  useEffect(() => {
    if (enabled) {
      load();
    }
  }, [enabled, load]);

  const isLoading = enabled && status !== 'loaded' && status !== 'error';

  return { users, isLoading, error };
}
