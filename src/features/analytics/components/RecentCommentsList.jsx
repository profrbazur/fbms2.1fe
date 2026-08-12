import Card from '../../../components/ui/Card.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { formatDateTime } from '../../reports/utils/formatters.js';

/**
 * V2.9 — "comments"/"own comments/history" (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md). Read-only, newest first (already sorted
 * server-side) — never editable/deletable/flaggable, matching Feedback's
 * own established immutability convention (ADR-027/030).
 */
function RecentCommentsList({ comments = [] }) {
  if (comments.length === 0) {
    return <EmptyState icon="chat" title="No comments yet" description="Recent open-ended feedback comments will appear here." />;
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <Card key={`${comment.feedbackSessionId}-${comment.questionText}`} className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{comment.referenceCode}</span>
            <span className="text-xs text-on-surface-variant">{formatDateTime(comment.submittedAt)}</span>
          </div>
          <p className="mt-1 text-xs text-on-surface-variant">{comment.questionText}</p>
          <p className="mt-1 text-sm text-on-surface">{comment.answer}</p>
        </Card>
      ))}
    </div>
  );
}

export default RecentCommentsList;
