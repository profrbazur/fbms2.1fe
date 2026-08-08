import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchLiveMonitoringSummary } from '../api/liveMonitoringApi.js';
import { LIVE_MONITORING_POLL_INTERVAL_MS } from '../constants/index.js';

const INITIAL_SUMMARY = {
  onlineCount: 0,
  offlineCount: 0,
  inactiveCount: 0,
  feedbackToday: 0,
  activeSurveysCount: 0,
  departmentsCount: 0,
  locationsCount: 0,
};

/**
 * Version 1 real-time strategy is polling only (no WebSockets/SignalR/
 * Socket.IO — see docs/ANDROID_ARCHITECTURE.md-style phase note in
 * docs/API_CONTRACT.md's Live Monitoring section). After the first
 * successful load, subsequent polls refresh `summary` silently
 * (`isLoading` only ever reflects the very first request) so the cards
 * don't flash a skeleton every poll cycle.
 */
export function useLiveMonitoringSummary() {
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasLoadedOnce = useRef(false);

  const load = useCallback(() => {
    return fetchLiveMonitoringSummary()
      .then((response) => {
        setSummary(response.data.data.summary);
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

  return { summary, isLoading, error, reload: load };
}
