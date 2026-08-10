import axiosClient from '../../../services/axiosClient.js';

export function fetchTabletsList(params = {}) {
  return axiosClient.get('/tablets', { params });
}
