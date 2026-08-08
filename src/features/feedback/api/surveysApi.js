import axiosClient from '../../../services/axiosClient.js';

/**
 * Feedback's own thin call to the shared `/surveys` endpoint (powers the
 * survey filter and the reference lookup used to display a session's
 * survey title) — matches the feature-isolation convention established
 * in features/surveys/api/surveysApi.js.
 */
export function fetchSurveysList(params = {}) {
  return axiosClient.get('/surveys', { params });
}
