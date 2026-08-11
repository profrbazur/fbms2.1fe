export const FEEDBACK_PAGE_SIZE = 10;

export const QUESTION_TYPE_LABELS = {
  rating: 'Rating (1-5)',
  yes_no: 'Yes / No',
  multiple_choice: 'Multiple Choice',
  short_text: 'Short Text',
  long_text: 'Long Text',
};

// V2.7 — mirrors the fixed backend/src/models/FeedbackSession.js
// RESPONDENT_TYPES enum. No lookup/API call needed (unlike Service Type)
// since respondentType is a plain string already present on the
// FeedbackSession object, not an id requiring a reference-data fetch.
export const RESPONDENT_TYPE_LABELS = {
  student: 'Student',
  employee: 'Employee',
  visitor: 'Visitor',
};
