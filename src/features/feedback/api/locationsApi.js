import axiosClient from '../../../services/axiosClient.js';

/**
 * Feedback's own thin call to the shared `/locations` endpoint (powers
 * the location filter and the reference lookup used to display a
 * session's collection location) — matches the feature-isolation
 * convention established in features/surveys/api/locationsApi.js.
 */
export function fetchLocations(params = {}) {
  return axiosClient.get('/locations', { params });
}
