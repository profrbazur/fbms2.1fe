import axiosClient from '../../../services/axiosClient.js';

/**
 * Reports' own thin call to the shared `/departments` endpoint (powers
 * the Super Admin department filter) — matches the feature-isolation
 * convention established in features/live-monitoring/api/departmentsApi.js
 * and its siblings.
 */
export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}
