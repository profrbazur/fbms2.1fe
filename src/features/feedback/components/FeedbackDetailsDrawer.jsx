import Drawer from '../../../components/ui/Drawer.jsx';
import InlineLoader from '../../../components/common/InlineLoader.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import QuestionAnswerViewer from './QuestionAnswerViewer.jsx';
import { useFeedbackDetail } from '../hooks/useFeedbackDetail.js';
import { formatDateTime, formatDuration, formatPersonnelName } from '../utils/formatters.js';
import { RESPONDENT_TYPE_LABELS } from '../constants/index.js';

/**
 * Read-only detail view for one feedback session — no edit controls
 * anywhere (feedback is immutable per this phase's design goals).
 * Fetches its own data on open via useFeedbackDetail rather than
 * requiring the caller to pass a pre-loaded record, so opening a row
 * from the list is a single id, matching Surveys' SurveyDrawer editing
 * an existing record by id.
 */
function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</p>
      <p className="text-sm text-on-surface">{value ?? '—'}</p>
    </div>
  );
}

function FeedbackDetailsDrawer({
  feedbackId,
  onClose,
  surveyById,
  tabletById,
  locationById,
  departmentById,
  serviceTypeById,
}) {
  const { feedbackSession, answers, isLoading, error } = useFeedbackDetail(feedbackId);

  const survey = feedbackSession ? surveyById[feedbackSession.surveyId] : null;
  const tablet = feedbackSession ? tabletById[feedbackSession.tabletId] : null;
  const location = feedbackSession ? locationById[feedbackSession.locationId] : null;
  const department = feedbackSession ? departmentById[feedbackSession.departmentId] : null;
  const serviceType =
    feedbackSession && serviceTypeById ? serviceTypeById[feedbackSession.serviceTypeId] : null;

  return (
    <Drawer
      open={Boolean(feedbackId)}
      onClose={onClose}
      title={feedbackSession ? feedbackSession.referenceCode : 'Feedback Details'}
      description="Read-only — feedback records cannot be edited or deleted."
    >
      {isLoading && (
        <div className="flex justify-center py-12">
          <InlineLoader label="Loading feedback details…" />
        </div>
      )}

      {!isLoading && error && (
        <ErrorState description="Unable to load this feedback session." />
      )}

      {!isLoading && !error && feedbackSession && (
        <div className="space-y-6">
          <section className="grid grid-cols-2 gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <InfoRow label="Survey" value={survey?.title ?? 'Unknown survey'} />
            <InfoRow label="Department" value={department?.name ?? 'Unknown department'} />
            <InfoRow
              label="Tablet"
              value={tablet ? `${tablet.deviceName} (${tablet.deviceCode})` : 'Unknown tablet'}
            />
            <InfoRow label="Location" value={location?.name ?? 'Unknown location'} />
            <InfoRow label="Submitted" value={formatDateTime(feedbackSession.submittedAt)} />
            <InfoRow label="Completed" value={formatDateTime(feedbackSession.completedAt)} />
            <InfoRow label="Duration" value={formatDuration(feedbackSession.durationSeconds)} />
            <InfoRow label="Status" value="Completed" />
            <InfoRow
              label="Served By"
              value={formatPersonnelName(feedbackSession.personnelId) ?? 'No staff attribution available'}
            />
            <InfoRow label="Service Type" value={serviceType?.name ?? 'No service type attribution available'} />
            <InfoRow
              label="Respondent Type"
              value={RESPONDENT_TYPE_LABELS[feedbackSession.respondentType] ?? 'No respondent type attribution available'}
            />
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-on-surface">Questions &amp; Answers</h3>
            <QuestionAnswerViewer answers={answers} />
          </section>
        </div>
      )}
    </Drawer>
  );
}

export default FeedbackDetailsDrawer;
