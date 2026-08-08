export function formatAverageRating(value) {
  return value == null ? '—' : value.toFixed(2);
}

export function formatDateTime(isoString) {
  if (!isoString) return 'Never';
  return new Date(isoString).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
