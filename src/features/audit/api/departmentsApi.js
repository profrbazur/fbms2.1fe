import axiosClient from '../../../services/axiosClient.js';

/**
 * Audit Logs' own thin call to the shared `/departments` endpoint (powers
 * the department filter and the reference lookup used to display a
 * log entry's department name) — matches the feature-isolation
 * convention already established in features/feedback/api/departmentsApi.js
 * and its siblings.
 */
export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}
