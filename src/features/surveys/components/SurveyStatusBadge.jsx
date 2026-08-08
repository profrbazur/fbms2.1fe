import Badge from '../../../components/ui/Badge.jsx';

const VARIANT_BY_STATUS = {
  draft: 'warning',
  published: 'success',
  archived: 'neutral',
};

const LABEL_BY_STATUS = {
  draft: 'Draft',
  published: 'Published',
  archived: 'Archived',
};

/**
 * Single shared status-label mapping for Survey's draft/published/
 * archived lifecycle (see docs/DATA_MODEL.md's `status` virtual) —
 * used by both SurveysPage's table and SurveyDrawer's header so the
 * two never drift into different color/label choices for the same
 * state, the exact inconsistency docs/SCREEN_INVENTORY.md §5 flagged
 * across rawhtml/'s status pills.
 */
function SurveyStatusBadge({ status }) {
  return <Badge variant={VARIANT_BY_STATUS[status] || 'neutral'}>{LABEL_BY_STATUS[status] || status}</Badge>;
}

export default SurveyStatusBadge;
