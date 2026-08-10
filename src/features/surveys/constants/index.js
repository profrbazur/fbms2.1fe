export const QUESTION_TYPE_OPTIONS = [
  { value: 'rating', label: 'Rating (1-5)' },
  { value: 'yes_no', label: 'Yes / No' },
  { value: 'multiple_choice', label: 'Multiple Choice' },
  { value: 'short_text', label: 'Short Text' },
  { value: 'long_text', label: 'Long Text' },
];

export const QUESTION_TYPE_LABELS = Object.fromEntries(
  QUESTION_TYPE_OPTIONS.map((option) => [option.value, option.label]),
);

export const MIN_MULTIPLE_CHOICE_OPTIONS = 2;

export const ASSIGNMENT_TYPE_OPTIONS = [
  { value: 'global', label: 'Global (all offices)' },
  { value: 'department', label: 'Department' },
  { value: 'location', label: 'Location' },
];

export const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
];

export const SURVEYS_PAGE_SIZE = 10;

// V2.5 — the three standardized management dimensions
// (backend/docs/v2/V2_5_SERVICE_QUALITY.md). Canonical identifiers only
// — the backend rejects any other value, and question wording is free
// to differ by Office while still mapping to one of these three.
export const SERVICE_QUALITY_CATEGORY_OPTIONS = [
  { value: '', label: 'None (no management category)' },
  { value: 'courtesy', label: 'Courtesy' },
  { value: 'clarity', label: 'Clarity' },
  { value: 'waiting_time', label: 'Waiting Time / Service Speed' },
];

export const SERVICE_QUALITY_CATEGORY_LABELS = {
  courtesy: 'Courtesy',
  clarity: 'Clarity',
  waiting_time: 'Waiting Time',
};
