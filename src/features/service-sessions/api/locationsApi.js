import axiosClient from '../../../services/axiosClient.js';

export function fetchLocations(params = {}) {
  return axiosClient.get('/locations', { params });
}
