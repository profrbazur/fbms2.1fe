import axiosClient from '../../../services/axiosClient.js';

/**
 * Live Monitoring's own thin call to the shared `/surveys` endpoint
 * (powers the survey filter) — matches the feature-isolation convention
 * established in features/feedback/api/surveysApi.js.
 */
export function fetchSurveysList(params = {}) {
  return axiosClient.get('/surveys', { params });
}
