import axiosClient from '../../../services/axiosClient.js';

/**
 * Surveys' own thin call to the shared `/locations` endpoint (powers
 * the Location-scoped assignment select), matching the same
 * feature-isolation convention as departmentsApi.js.
 */
export function fetchLocations(params = {}) {
  return axiosClient.get('/locations', { params });
}
