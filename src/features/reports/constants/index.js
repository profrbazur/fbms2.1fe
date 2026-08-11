/**
 * Same design-token-derived palette as features/dashboard/constants —
 * ADR-037 established recharts as the project's one charting library and
 * these literal color values as the approved source (Recharts needs SVG
 * fill/stroke values, not Tailwind utility classes).
 */
export const CHART_COLORS = {
  primary: '#004731',
  secondary: '#5f5e5e',
  tertiary: '#88d982',
  error: '#ba1a1a',
  outlineVariant: '#bfc9c2',
};

export const TREND_DAY_OPTIONS = [
  { value: 7, label: 'Last 7 Days' },
  { value: 30, label: 'Last 30 Days' },
];

export const REPORT_TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'breakdown', label: 'Breakdown' },
  { key: 'serviceQuality', label: 'Service Quality' },
  { key: 'serviceTypes', label: 'Service Types' },
  { key: 'respondentTypes', label: 'Respondent Types' },
  { key: 'surveys', label: 'Survey Performance' },
  { key: 'tablets', label: 'Tablet Contribution' },
];
