import axiosClient from '../../../services/axiosClient.js';

export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}

export function fetchDepartment(id) {
  return axiosClient.get(`/departments/${id}`);
}

export function createDepartment(payload) {
  return axiosClient.post('/departments', payload);
}

export function updateDepartment(id, payload) {
  return axiosClient.patch(`/departments/${id}`, payload);
}
