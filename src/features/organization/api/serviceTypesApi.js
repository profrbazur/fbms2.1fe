import axiosClient from '../../../services/axiosClient.js';

export function fetchServiceTypes(params = {}) {
  return axiosClient.get('/service-types', { params });
}

export function fetchServiceType(id) {
  return axiosClient.get(`/service-types/${id}`);
}

export function createServiceType(payload) {
  return axiosClient.post('/service-types', payload);
}

export function updateServiceType(id, payload) {
  return axiosClient.patch(`/service-types/${id}`, payload);
}
