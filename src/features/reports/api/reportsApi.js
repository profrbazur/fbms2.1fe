import axiosClient from '../../../services/axiosClient.js';

export function fetchFeedbackSummaryReport(params = {}) {
  return axiosClient.get('/reports/feedback-summary', { params });
}
