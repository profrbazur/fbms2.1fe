import axiosClient from '../../../services/axiosClient.js';

/**
 * Reports' own thin call to the shared `/surveys` endpoint (powers the
 * survey filter). Unlike Live Monitoring's equivalent, this deliberately
 * does not filter to `isPublished=true` — the Survey Performance table
 * includes draft surveys, and a Super Admin filtering the whole report by
 * survey should be able to pick one of those too.
 */
export function fetchSurveysList(params = {}) {
  return axiosClient.get('/surveys', { params });
}
