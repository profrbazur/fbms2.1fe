import axiosClient from '../../../services/axiosClient.js';

export function fetchAdvancedAnalytics(params = {}) {
  return axiosClient.get('/analytics/advanced', { params });
}
