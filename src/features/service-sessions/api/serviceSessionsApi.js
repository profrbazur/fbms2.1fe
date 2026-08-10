import axiosClient from '../../../services/axiosClient.js';

// V2.4 — read-only. Mutation (staff PIN login/logout) belongs exclusively
// to the device-authenticated kiosk flow, never this admin API.
export function fetchServiceSessionsList(params = {}) {
  return axiosClient.get('/service-sessions', { params });
}

export function fetchServiceSession(id) {
  return axiosClient.get(`/service-sessions/${id}`);
}
