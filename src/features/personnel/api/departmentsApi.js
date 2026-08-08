import axiosClient from '../../../services/axiosClient.js';

/**
 * Personnel needs a department picker (filter + form select), but
 * features must not import directly from another business feature
 * (see docs/CODING_STANDARDS.md / this phase's Frontend Feature
 * Structure rule) — so this is Personnel's own thin call to the
 * shared `/departments` endpoint, not a reuse of
 * features/organization/api/departmentsApi.js.
 */
export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}
