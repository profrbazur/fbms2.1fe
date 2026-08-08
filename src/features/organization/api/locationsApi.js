import axiosClient from '../../../services/axiosClient.js';

export function fetchLocations(params = {}) {
  return axiosClient.get('/locations', { params });
}

export function fetchLocation(id) {
  return axiosClient.get(`/locations/${id}`);
}

export function createLocation(payload) {
  return axiosClient.post('/locations', payload);
}

export function updateLocation(id, payload) {
  return axiosClient.patch(`/locations/${id}`, payload);
}
