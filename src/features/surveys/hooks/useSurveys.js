import { useCallback, useEffect, useState } from 'react';
import { fetchSurveysList } from '../api/surveysApi.js';
import { SURVEYS_PAGE_SIZE } from '../constants/index.js';

const INITIAL_PAGINATION = { page: 1, limit: SURVEYS_PAGE_SIZE, total: 0, pages: 0 };

/**
 * filters: { departmentId?, locationId?, status?, search? }. `status`
 * ('draft'|'published'|'archived') is translated to the backend's
 * isPublished/isArchived boolean pair here so the rest of the feature
 * can work with the friendlier single-status concept the UI presents.
 */
function statusToBooleanParams(status) {
  if (status === 'draft') return { isPublished: 'false', isArchived: 'false' };
  if (status === 'published') return { isPublished: 'true', isArchived: 'false' };
  if (status === 'archived') return { isArchived: 'true' };
  return {};
}

export function useSurveys(filters = {}) {
  const [surveys, setSurveys] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { departmentId, locationId, status, search } = filters;
  const filterKey = `${departmentId ?? ''}|${locationId ?? ''}|${status ?? ''}|${search ?? ''}`;

  // "Adjusting state when a prop changes" (React docs pattern) — same
  // approach used by usePersonnel.js/useTablets.js.
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const load = useCallback(() => {
    const params = { page, limit: SURVEYS_PAGE_SIZE, ...statusToBooleanParams(status) };
    if (departmentId) params.departmentId = departmentId;
    if (locationId) params.locationId = locationId;
    if (search) params.search = search;

    return fetchSurveysList(params)
      .then((response) => {
        setSurveys(response.data.data.surveys);
        setPagination(response.data.data.pagination);
        setError(null);
      })
      .catch((loadError) => setError(loadError))
      .finally(() => setIsLoading(false));
  }, [page, departmentId, locationId, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  return { surveys, pagination, page, setPage, isLoading, error, reload: load };
}
