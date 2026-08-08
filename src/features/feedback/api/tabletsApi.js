import axiosClient from '../../../services/axiosClient.js';

/**
 * Feedback's own thin call to the shared `/tablets` endpoint (powers the
 * reference lookup used to display a session's collecting tablet) —
 * matches the feature-isolation convention established in
 * features/tablets/api/tabletsApi.js.
 */
export function fetchTabletsList(params = {}) {
  return axiosClient.get('/tablets', { params });
}
