import axiosClient from '../../../services/axiosClient.js';

/**
 * Live Monitoring's own thin call to the shared `/locations` endpoint
 * (powers the location filter) — matches the feature-isolation convention
 * established in features/feedback/api/locationsApi.js.
 */
export function fetchLocations(params = {}) {
  return axiosClient.get('/locations', { params });
}
