export const AUDIT_LOG_PAGE_SIZE = 10;

// Mirrors backend/src/models/AuditLog.js's AUDIT_ACTIONS exactly — kept
// in sync manually (a small, closed, rarely-changing set) rather than
// fetched from the API, the same convention QUESTION_TYPE_LABELS
// already established in features/feedback/constants/index.js.
export const ACTION_LABELS = {
  'auth.login': 'Login',
  'auth.logout': 'Logout',
  'settings.update': 'Settings Updated',
  'settings.logo_upload': 'Logo Uploaded',
  'department.create': 'Department Created',
  'department.update': 'Department Updated',
  'department.activate': 'Department Activated',
  'department.deactivate': 'Department Deactivated',
  'location.create': 'Location Created',
  'location.update': 'Location Updated',
  'location.activate': 'Location Activated',
  'location.deactivate': 'Location Deactivated',
  'personnel.create': 'Personnel Created',
  'personnel.update': 'Personnel Updated',
  'personnel.link': 'Personnel Linked to Account',
  'personnel.unlink': 'Personnel Unlinked from Account',
  'personnel.activate': 'Personnel Activated',
  'personnel.deactivate': 'Personnel Deactivated',
  'tablet.create': 'Tablet Registered',
  'tablet.update': 'Tablet Updated',
  'tablet.activate': 'Tablet Activated',
  'tablet.deactivate': 'Tablet Deactivated',
  'tablet.regenerate_token': 'Activation Token Regenerated',
  'survey.create': 'Survey Created',
  'survey.update': 'Survey Updated',
  'survey.publish': 'Survey Published',
  'survey.unpublish': 'Survey Unpublished',
  'survey.archive': 'Survey Archived',
  'question.create': 'Question Added',
  'question.update': 'Question Updated',
};

export const ENTITY_TYPE_LABELS = {
  auth: 'Authentication',
  settings: 'Settings',
  department: 'Department',
  location: 'Location',
  personnel: 'Personnel',
  tablet: 'Tablet',
  survey: 'Survey',
  question: 'Question',
};

export function actionLabel(action) {
  return ACTION_LABELS[action] ?? action;
}

export function entityTypeLabel(entityType) {
  return ENTITY_TYPE_LABELS[entityType] ?? entityType;
}
