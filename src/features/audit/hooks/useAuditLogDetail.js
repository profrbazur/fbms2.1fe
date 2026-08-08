import { useCallback, useEffect, useState } from 'react';
import { fetchAuditLogDetail } from '../api/auditLogsApi.js';

/**
 * Loads a single audit log entry's full detail on demand — used by
 * AuditLogDetailsDrawer, mirroring features/feedback/hooks/useFeedbackDetail.js's
 * enabled-fetch/status-derived-isLoading pattern.
 */
export function useAuditLogDetail(id) {
  const [auditLog, setAuditLog] = useState(null);
  const [status, setStatus] = useState('idle');

  const load = useCallback(() => {
    if (!id) return Promise.resolve();

    return fetchAuditLogDetail(id)
      .then((response) => {
        setAuditLog(response.data.data.auditLog);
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
    auditLog: id ? auditLog : null,
    isLoading,
    error: id && status === 'error' ? true : null,
  };
}
