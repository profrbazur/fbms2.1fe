import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchNotifications } from '../api/notificationsApi.js';
import { LIVE_MONITORING_POLL_INTERVAL_MS } from '../../live-monitoring/constants/index.js';

const INITIAL_STATE = {
  notifications: [],
  counts: { total: 0, deviceOffline: 0, satisfactionBelowTarget: 0, repeatedLowRating: 0 },
};

/**
 * V2.10 — derived, read-only notifications. Reuses Live Monitoring's own
 * polling constant/pattern rather than introducing a second cadence
 * (`LIVE_MONITORING_POLL_INTERVAL_MS`, 30s) — this project's Real-Time
 * Strategy is polling-only (no WebSockets/SSE). After the first successful
 * load, subsequent polls refresh state silently, matching
 * `useLiveMonitoringSummary`'s own "no skeleton flash on every poll"
 * convention.
 */
export function useNotifications() {
  const [state, setState] = useState(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasLoadedOnce = useRef(false);

  const load = useCallback(() => {
    return fetchNotifications()
      .then((response) => {
        setState(response.data.data);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => {
        hasLoadedOnce.current = true;
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    load();
    const intervalId = setInterval(load, LIVE_MONITORING_POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [load]);

  return { ...state, isLoading, error, reload: load };
}
