export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * V2.4 — FeedbackSession.personnelId is populated to a small Personnel
 * projection when the session was collected during a staff ServiceSession;
 * null for every pre-V2.4 or v1-submitted session. Mirrors Personnel's
 * own fullName virtual (firstName middleName lastName suffix).
 */
export function formatPersonnelName(personnel) {
  if (!personnel) return null;
  return [personnel.firstName, personnel.middleName, personnel.lastName, personnel.suffix]
    .filter(Boolean)
    .join(' ');
}

export function formatDuration(totalSeconds) {
  if (totalSeconds == null) return '—';
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds}s`;
}
