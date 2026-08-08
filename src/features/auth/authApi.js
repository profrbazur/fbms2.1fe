import axiosClient from '../../services/axiosClient.js';

export function loginRequest(email, password) {
  return axiosClient.post('/auth/login', { email, password });
}

export function fetchCurrentUser() {
  return axiosClient.get('/auth/me');
}

export function logoutRequest() {
  return axiosClient.post('/auth/logout');
}
