export const DATE_FORMAT_OPTIONS = [
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2026-08-07)' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (08/07/2026)' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (07/08/2026)' },
];

export const TIME_FORMAT_OPTIONS = [
  { value: '12h', label: '12-hour (2:30 PM)' },
  { value: '24h', label: '24-hour (14:30)' },
];

export const TREND_WINDOW_OPTIONS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
];

// Curated fallback for browsers without Intl.supportedValuesOf (Safari <
// 17). The primary source of truth is getTimezoneOptions() below, which
// asks the browser directly so this list never needs to be kept in sync
// with the backend's own full-IANA-database validation by hand.
const FALLBACK_TIMEZONES = [
  'UTC',
  'Asia/Manila',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Asia/Hong_Kong',
  'Australia/Sydney',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
];

export function getTimezoneOptions() {
  if (typeof Intl.supportedValuesOf === 'function') {
    try {
      return ['UTC', ...Intl.supportedValuesOf('timeZone')];
    } catch {
      return FALLBACK_TIMEZONES;
    }
  }
  return FALLBACK_TIMEZONES;
}
