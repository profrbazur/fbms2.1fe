import axiosClient from '../../../services/axiosClient.js';

export function fetchPersonnelList(params = {}) {
  return axiosClient.get('/personnel', { params });
}

export function fetchPersonnel(id) {
  return axiosClient.get(`/personnel/${id}`);
}

export function createPersonnel(payload) {
  return axiosClient.post('/personnel', payload);
}

export function updatePersonnel(id, payload) {
  return axiosClient.patch(`/personnel/${id}`, payload);
}

export function fetchLinkableUsers() {
  return axiosClient.get('/personnel/linkable-users');
}
