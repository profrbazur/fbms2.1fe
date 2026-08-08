import axiosClient from '../../../services/axiosClient.js';

export function fetchAuditLogList(params = {}) {
  return axiosClient.get('/audit-logs', { params });
}

export function fetchAuditLogDetail(id) {
  return axiosClient.get(`/audit-logs/${id}`);
}
