import axiosClient from '../../../services/axiosClient.js';

export function fetchOrganizationSettings() {
  return axiosClient.get('/organization');
}

export function updateOrganizationSettings(payload) {
  return axiosClient.patch('/organization', payload);
}
