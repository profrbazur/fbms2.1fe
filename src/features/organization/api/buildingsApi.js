import axiosClient from '../../../services/axiosClient.js';

export function fetchBuildings(params = {}) {
  return axiosClient.get('/buildings', { params });
}

export function fetchBuilding(id) {
  return axiosClient.get(`/buildings/${id}`);
}

export function createBuilding(payload) {
  return axiosClient.post('/buildings', payload);
}

export function updateBuilding(id, payload) {
  return axiosClient.patch(`/buildings/${id}`, payload);
}
