import axiosClient from '../../../services/axiosClient.js';

export function fetchDashboardSummary(params = {}) {
  return axiosClient.get('/dashboard/summary', { params });
}
