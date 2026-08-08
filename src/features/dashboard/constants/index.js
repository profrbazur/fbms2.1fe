/**
 * Chart colors are drawn directly from the app's existing design tokens
 * (frontend/src/index.css custom properties), not invented — Recharts
 * needs literal color values (SVG fill/stroke), it can't consume Tailwind
 * utility classes the way the rest of the app's components do.
 */
export const CHART_COLORS = {
  primary: '#004731', // --color-primary-container
  secondary: '#5f5e5e', // --color-secondary
  tertiary: '#88d982', // --color-tertiary-fixed-dim
  error: '#ba1a1a', // --color-error
  outlineVariant: '#bfc9c2', // --color-outline-variant
};

// Mirrors features/live-monitoring/constants/index.js's STATUS_BADGE_CONFIG
// semantic mapping (online=success/tertiary, offline=warning/secondary,
// inactive=danger/error) so the same status means the same color on both
// the Live Monitoring table and this Dashboard's chart.
export const TABLET_STATUS_CHART_COLORS = {
  online: CHART_COLORS.tertiary,
  offline: CHART_COLORS.secondary,
  inactive: CHART_COLORS.error,
};

export const SURVEY_STATUS_CHART_COLORS = {
  draft: CHART_COLORS.secondary,
  published: CHART_COLORS.tertiary,
  archived: CHART_COLORS.outlineVariant,
};

export const TREND_DAY_OPTIONS = [
  { value: 7, label: 'Last 7 Days' },
  { value: 30, label: 'Last 30 Days' },
];

export const RECENT_FEEDBACK_LIMIT = 5;
