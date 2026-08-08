import axiosClient from '../../../services/axiosClient.js';

export function fetchSettings() {
  return axiosClient.get('/settings');
}

export function updateSettings(payload) {
  return axiosClient.patch('/settings', payload);
}

/**
 * `file` is sent as multipart/form-data. `axiosClient`'s instance-level
 * default (`Content-Type: application/json`, see services/axiosClient.js)
 * is NOT automatically dropped for a `FormData` body in this project's
 * axios version/config — sending it as-is silently mislabels the
 * multipart body as JSON, which the backend's `express.json()` middleware
 * then simply ignores (no error, `req.body` just stays empty) and
 * `multer` never sees a file at all. Explicitly clearing the header here
 * lets axios's own `FormData` detection set the correct
 * `multipart/form-data; boundary=...` value instead.
 */
export function uploadLogo(file) {
  const formData = new FormData();
  formData.append('logo', file);
  return axiosClient.post('/settings/logo', formData, {
    headers: { 'Content-Type': undefined },
  });
}
