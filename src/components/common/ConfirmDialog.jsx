import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';

/**
 * Shared confirmation dialog. rawhtml/'s Settings page was the only page
 * with a real confirmation pattern (type-to-confirm); every other
 * destructive action had none (see docs/SCREEN_INVENTORY.md §4/§5).
 * Feature pages should use this for every destructive action instead of
 * firing immediately.
 */
function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = true,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {description && (
        <p className="text-sm text-on-surface-variant">{description}</p>
      )}
    </Modal>
  );
}

export default ConfirmDialog;
