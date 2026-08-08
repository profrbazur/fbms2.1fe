import axiosClient from '../../../services/axiosClient.js';

/**
 * Feedback's own thin call to the shared `/departments` endpoint (powers
 * the department filter and the reference lookup used to display a
 * session's department name) — matches the feature-isolation convention
 * established in features/surveys/api/departmentsApi.js and its
 * siblings.
 */
export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}
