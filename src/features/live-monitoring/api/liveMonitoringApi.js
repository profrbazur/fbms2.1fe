import axiosClient from '../../../services/axiosClient.js';

export function fetchLiveMonitoringSummary() {
  return axiosClient.get('/live-monitoring/summary');
}

export function fetchMonitoredTablets(params = {}) {
  return axiosClient.get('/live-monitoring/tablets', { params });
}

export function fetchTabletMonitorDetail(id) {
  return axiosClient.get(`/live-monitoring/tablets/${id}`);
}
