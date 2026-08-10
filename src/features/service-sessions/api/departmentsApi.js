import axiosClient from '../../../services/axiosClient.js';

// Service Sessions' own thin call to the shared `/departments` endpoint —
// matches the same feature-isolation convention as every other feature's
// local departmentsApi.js (features must not import across each other).
export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}
