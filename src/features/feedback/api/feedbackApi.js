import axiosClient from '../../../services/axiosClient.js';

export function fetchFeedbackList(params = {}) {
  return axiosClient.get('/feedback', { params });
}

export function fetchFeedbackDetail(id) {
  return axiosClient.get(`/feedback/${id}`);
}
