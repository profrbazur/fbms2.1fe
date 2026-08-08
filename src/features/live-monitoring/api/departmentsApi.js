import axiosClient from '../../../services/axiosClient.js';

/**
 * Live Monitoring's own thin call to the shared `/departments` endpoint
 * (powers the department filter) — matches the feature-isolation
 * convention established in features/feedback/api/departmentsApi.js and
 * its siblings.
 */
export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}
