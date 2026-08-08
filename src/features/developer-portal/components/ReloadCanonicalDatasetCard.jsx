import { useState } from 'react';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import ConfirmDialog from '../../../components/common/ConfirmDialog.jsx';
import MermaidDiagram from './MermaidDiagram.jsx';
import { reloadCanonicalDataset } from '../api/developerPortalApi.js';

const RELOAD_FLOW_DIAGRAM = `flowchart TD
  A[Administrator] --> B[Confirmation Dialog]
  B --> C[Load Canonical Dataset]
  C --> D[Database Restored]
  D --> E[Dashboard / Reports / Feedback Updated]`;

/**
 * Super Admin only administration card (enforced both here — the
 * DeveloperPortalPage never renders this component for another role —
 * and, authoritatively, server-side via authorizeRoles('super_admin')
 * on POST /api/v1/developer-portal/reload-canonical-dataset).
 *
 * Deletes any FeedbackSession/FeedbackAnswer created after the P9.1
 * canonical baseline (e.g. real feedback submitted by a student's
 * mobile app during testing) and re-applies the canonical 3,000
 * sessions — see docs/DECISIONS.md ADR-052. A ConfirmDialog gates the
 * action since it is destructive to any such testing data; the result
 * (counts, or an error) is shown inline rather than in a second modal,
 * matching Settings' save-result pattern.
 */
function ReloadCanonicalDatasetCard() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function handleConfirm() {
    setShowConfirm(false);
    setIsSubmitting(true);
    setError('');
    setResult(null);

    try {
      const response = await reloadCanonicalDataset();
      setResult(response.data.data);
    } catch (reloadException) {
      setError(
        reloadException.response?.data?.message ||
          'Unable to reload the canonical dataset. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="mb-8 border-2 border-primary/30 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
            <Icon name="restart_alt" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-on-surface">Reload Canonical Dataset</h2>
            <p className="mt-1 max-w-2xl text-sm text-on-surface-variant">
              Restores the P9.1 Canonical Demonstration Dataset (3,000 realistic historical
              feedback sessions). Use this between student groups so everyone tests against the
              same known-good data. <strong>Any feedback submitted after the canonical dataset was
              last loaded — including everything a mobile app just submitted during testing — will
              be permanently removed.</strong> Departments, Locations, Tablets, Surveys, Users, and
              Settings are never affected.
            </p>
          </div>
        </div>
        <Button
          variant="danger"
          onClick={() => setShowConfirm(true)}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Reloading…' : 'Reload Canonical Dataset'}
        </Button>
      </div>

      {result && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-tertiary-fixed/40 px-4 py-3 text-sm text-on-tertiary-fixed-variant"
        >
          Reload complete. Removed {result.deletedSessions} extra feedback session(s) (
          {result.deletedAnswers} answer(s)); restored {result.restoredSessions} canonical session(s)
          ({result.restoredAnswers} answer(s)).
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">
          {error}
        </p>
      )}

      <MermaidDiagram id="reload-flow" title="What happens when you reload" definition={RELOAD_FLOW_DIAGRAM} />

      <ConfirmDialog
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Reload the canonical demonstration dataset?"
        description="All feedback generated after the canonical dataset (for example, submissions from a mobile app you or a student have been testing) will be permanently removed. The 3,000-session canonical dataset will then be restored. This cannot be undone."
        confirmLabel="Reload Dataset"
      />
    </Card>
  );
}

export default ReloadCanonicalDatasetCard;
