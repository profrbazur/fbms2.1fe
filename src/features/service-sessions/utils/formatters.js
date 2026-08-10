export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * ServiceSession.personnelId is populated to a small Personnel
 * projection (firstName/middleName/lastName/suffix/employeeNumber/
 * position) — mirrors Personnel.fullName's own virtual (firstName
 * middleName lastName suffix) so the two never display differently.
 */
export function formatPersonnelName(personnel) {
  if (!personnel) return '—';
  return [personnel.firstName, personnel.middleName, personnel.lastName, personnel.suffix]
    .filter(Boolean)
    .join(' ');
}
