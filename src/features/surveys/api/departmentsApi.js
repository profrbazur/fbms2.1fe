import axiosClient from '../../../services/axiosClient.js';

/**
 * Surveys' own thin call to the shared `/departments` endpoint (powers
 * the department filter and the Survey Details assignment-type select)
 * — matches the feature-isolation convention established in
 * features/personnel/api/departmentsApi.js and features/tablets/api/departmentsApi.js.
 */
export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}
