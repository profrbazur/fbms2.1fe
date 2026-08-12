import axiosClient from '../../../services/axiosClient.js';

export function fetchNotifications() {
  return axiosClient.get('/notifications');
}
