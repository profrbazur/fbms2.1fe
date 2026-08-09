// Mirrors the backend's `isGlobalReadRole` (backend/src/utils/roleScope.js,
// V2.2) — Senior Leadership is a second global, read-only role alongside
// Super Admin. Used only to decide whether an existing *read-only*
// department/office filter control should be shown; it must never gate a
// create/edit/delete/publish control (those stay on an exact
// `role === 'super_admin'` check, unchanged).
export const GLOBAL_ROLES = ['super_admin', 'senior_leadership'];

export function isGlobalRole(role) {
  return GLOBAL_ROLES.includes(role);
}
