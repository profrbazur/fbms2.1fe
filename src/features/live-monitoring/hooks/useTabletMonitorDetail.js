import { useCallback, useEffect, useState } from 'react';
import { fetchTabletMonitorDetail } from '../api/liveMonitoringApi.js';

/**
 * Loads one tablet's monitoring detail on demand — used by
 * TabletMonitorDrawer, following the same enabled-fetch/status-derived-
 * isLoading pattern as features/feedback/hooks/useFeedbackDetail.js.
 */
export function useTabletMonitorDetail(id) {
  const [tablet, setTablet] = useState(null);
  const [department, setDepartment] = useState(null);
  const [status, setStatus] = useState('idle');

  const load = useCallback(() => {
    if (!id) return Promise.resolve();

    return fetchTabletMonitorDetail(id)
      .then((response) => {
        setTablet(response.data.data.tablet);
        setDepartment(response.data.data.department);
        setStatus('loaded');
      })
      .catch(() => setStatus('error'));
  }, [id]);

  useEffect(() => {
    if (id) {
      load();
    }
  }, [id, load]);

  const isLoading = Boolean(id) && status !== 'loaded' && status !== 'error';

  return {
    tablet: id ? tablet : null,
    department: id ? department : null,
    isLoading,
    error: id && status === 'error' ? true : null,
  };
}
