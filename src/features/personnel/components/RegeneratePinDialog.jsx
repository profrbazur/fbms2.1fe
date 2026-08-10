import { useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import { regeneratePersonnelPin } from '../api/personnelApi.js';
import CopyPinButton from './CopyPinButton.jsx';

/**
 * V2.4 — two-step dialog modeled directly on
 * tablets/components/RegenerateTokenDialog.jsx: confirm the regeneration
 * (the previous PIN stops working immediately), then show the new
 * 6-digit PIN exactly once so the Super Admin can copy it before
 * closing. The PIN is never retrievable again after this dialog closes —
 * only pinHash persists server-side.
 */
function RegeneratePinDialog({ open, personnel, onClose, onRegenerated }) {
  const [phase, setPhase] = useState('confirm');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setPhase('confirm');
      setNewPin('');
      setError('');
    }
  }

  async function handleConfirm() {
    if (!personnel || isSubmitting) return;
    setIsSubmitting(true);
    setError('');

    try {
      const response = await regeneratePersonnelPin(personnel._id);
      setNewPin(response.data.data.pin);
      setPhase('result');
      onRegenerated(response.data.data.personnel);
    } catch (regenerateException) {
      setError(
        regenerateException.response?.data?.message ||
          'Unable to regenerate the Staff PIN. Please try again.',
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
        title="New Staff PIN"
        footer={<Button onClick={onClose}>Done</Button>}
      >
        <p className="mb-3 text-sm text-on-surface-variant">
          The previous Staff PIN for &quot;{personnel?.fullName}&quot; no longer works. Copy the new
          PIN now — it will not be shown again after you close this dialog.
        </p>
        <div className="flex items-center justify-between gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3">
          <span className="font-mono text-lg font-bold tracking-widest text-primary">{newPin}</span>
          <CopyPinButton pin={newPin} label="Copy new Staff PIN" />
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Regenerate Staff PIN?"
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
        {personnel
          ? `This immediately invalidates the current Staff PIN for "${personnel.fullName}" (${personnel.employeeNumber}). They will need the new PIN to start a service session on a kiosk tablet.`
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

export default RegeneratePinDialog;
