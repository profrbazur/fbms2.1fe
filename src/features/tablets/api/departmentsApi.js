import axiosClient from '../../../services/axiosClient.js';

/**
 * Tablets needs a department picker (filter), but features must not
 * import directly from another business feature (see
 * docs/CODING_STANDARDS.md / the Frontend Feature Structure rule) — so
 * this is Tablets' own thin call to the shared `/departments` endpoint,
 * matching the same convention established in
 * features/personnel/api/departmentsApi.js.
 */
export function fetchDepartments(params = {}) {
  return axiosClient.get('/departments', { params });
}
