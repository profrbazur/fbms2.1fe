import axiosClient from '../../../services/axiosClient.js';

/**
 * Feedback's own thin call to the shared `/service-types` endpoint
 * (powers the reference lookup used to display a session's attributed
 * Service Type) — matches the feature-isolation convention established
 * in features/organization/api/serviceTypesApi.js.
 */
export function fetchServiceTypesList(params = {}) {
  return axiosClient.get('/service-types', { params });
}
