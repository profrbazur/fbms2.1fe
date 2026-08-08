import { useCallback, useEffect, useState } from 'react';
import { fetchAuditLogList } from '../api/auditLogsApi.js';
import { AUDIT_LOG_PAGE_SIZE } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: AUDIT_LOG_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { search?, action?, entityType?, departmentId?, outcome?,
 * dateFrom?, dateTo? }. Mirrors useFeedbackSessions.js's shape
 * (page-reset-on-filter-change pattern included) — the backend performs
 * all real filtering/authorization; this hook only manages request
 * params and pagination state.
 */
export function useAuditLogs(filters = {}) {
  const [auditLogs, setAuditLogs] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { search, action, entityType, departmentId, outcome, dateFrom, dateTo } = filters;
  const filterKey = `${search ?? ''}|${action ?? ''}|${entityType ?? ''}|${departmentId ?? ''}|${outcome ?? ''}|${dateFrom ?? ''}|${dateTo ?? ''}`;

  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const load = useCallback(() => {
    const params = { page, limit: AUDIT_LOG_PAGE_SIZE };
    if (search) params.search = search;
    if (action) params.action = action;
    if (entityType) params.entityType = entityType;
    if (departmentId) params.departmentId = departmentId;
    if (outcome) params.outcome = outcome;
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;

    return fetchAuditLogList(params)
      .then((response) => {
        setAuditLogs(response.data.data.auditLogs);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [page, search, action, entityType, departmentId, outcome, dateFrom, dateTo]);

  useEffect(() => {
    load();
  }, [load]);

  return { auditLogs, pagination, page, setPage, isLoading, error, reload: load };
}
