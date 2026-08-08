import axiosClient from '../../../services/axiosClient.js';

/**
 * Tablets' own thin call to the shared `/locations` endpoint (powers
 * the location filter and the Register/Edit Tablet form's location
 * select) — matches the same feature-isolation convention as
 * departmentsApi.js.
 */
export function fetchLocations(params = {}) {
  return axiosClient.get('/locations', { params });
}
