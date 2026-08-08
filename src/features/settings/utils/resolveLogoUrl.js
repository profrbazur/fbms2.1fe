const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';
// Uploaded logo files are served from the backend's root (/uploads/...),
// not under the /api/v1 prefix — strip it to get the bare origin.
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v\d+\/?$/, '');

/**
 * `logoUrl` is either a relative path written by POST /settings/logo
 * (e.g. "/uploads/logos/logo-....png") or a manually-typed absolute
 * http(s) URL (still supported unchanged via the older
 * PATCH /api/v1/organization endpoint). Only the former needs the
 * backend origin prefixed.
 */
export function resolveLogoUrl(logoUrl) {
  if (!logoUrl) return null;
  if (/^https?:\/\//i.test(logoUrl)) return logoUrl;
  return `${BACKEND_ORIGIN}${logoUrl}`;
}
