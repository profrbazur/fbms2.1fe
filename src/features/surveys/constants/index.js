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
