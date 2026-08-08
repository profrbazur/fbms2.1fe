import { useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import { regenerateActivationToken } from '../api/tabletsApi.js';
import CopyTokenButton from './CopyTokenButton.jsx';

/**
 * Two-step dialog: confirm the regeneration (the old token stops
 * working immediately once regenerated), then show the newly-generated
 * token once so the Super Admin can copy it before closing. Modeled on
 * ConfirmDialog but extended with a result step, since a plain
 * confirm-and-close would make the new token unrecoverable without a
 * second regeneration.
 */
function RegenerateTokenDialog({ open, tablet, onClose, onRegenerated }) {
  const [phase, setPhase] = useState('confirm');
  const [newToken, setNewToken] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setPhase('confirm');
      setNewToken('');
      setError('');
    }
  }

  async function handleConfirm() {
    if (!tablet || isSubmitting) return;
    setIsSubmitting(true);
    setError('');

    try {
      const response = await regenerateActivationToken(tablet._id);
      const updatedTablet = response.data.data.tablet;
      setNewToken(updatedTablet.activationToken);
      setPhase('result');
      onRegenerated(updatedTablet);
    } catch (regenerateException) {
      setError(
        regenerateException.response?.data?.message ||
          'Unable to regenerate the activation token. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (phase === 'result') {
    return (
      <Modal
        open={open}
        onClose={onClose}
        title="New Activation Token"
        footer={<Button onClick={onClose}>Done</Button>}
      >
        <p className="mb-3 text-sm text-on-surface-variant">
          The previous activation token for &quot;{tablet?.deviceName}&quot; no longer works. Copy
          the new token now — it will not be shown again after you close this dialog.
        </p>
        <div className="flex items-center justify-between gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3">
          <span className="font-mono text-sm font-bold text-primary">{newToken}</span>
          <CopyTokenButton token={newToken} label="Copy new activation token" />
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Regenerate activation token?"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirm} disabled={isSubmitting}>
            {isSubmitting ? 'Regenerating…' : 'Regenerate'}
          </Button>
        </>
      }
    >
      <p className="text-sm text-on-surface-variant">
        {tablet
          ? `This immediately invalidates the current activation token for "${tablet.deviceName}" (${tablet.deviceCode}). The tablet will need to be re-activated with the new token.`
          : ''}
      </p>
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
          {error}
        </p>
      )}
    </Modal>
  );
}

export default RegenerateTokenDialog;
