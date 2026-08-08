export function formatDateTime(isoString) {
  if (!isoString) return 'Never';
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
