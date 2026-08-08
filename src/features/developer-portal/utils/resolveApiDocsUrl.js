const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';
// Swagger UI/OpenAPI (V2.1) is served from the backend's root
// (/api-docs, /openapi.json), not under the /api/v1 prefix — same
// origin-stripping pattern as resolveLogoUrl.js.
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v\d+\/?$/, '');

export const API_DOCS_URL = `${BACKEND_ORIGIN}/api-docs`;
export const OPENAPI_SPEC_URL = `${BACKEND_ORIGIN}/openapi.json`;
