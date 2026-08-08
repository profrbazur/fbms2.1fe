import axiosClient from '../../../services/axiosClient.js';

export function fetchTabletsList(params = {}) {
  return axiosClient.get('/tablets', { params });
}

export function fetchTablet(id) {
  return axiosClient.get(`/tablets/${id}`);
}

export function createTablet(payload) {
  return axiosClient.post('/tablets', payload);
}

export function updateTablet(id, payload) {
  return axiosClient.patch(`/tablets/${id}`, payload);
}

export function regenerateActivationToken(id) {
  return axiosClient.post(`/tablets/${id}/regenerate-token`);
}
