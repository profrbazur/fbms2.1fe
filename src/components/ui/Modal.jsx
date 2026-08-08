import { useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';
import { cn } from '../../utils/cn.js';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';

/**
 * Single centered-dialog implementation intended to replace the three
 * incompatible modal patterns found across rawhtml/ (see
 * docs/SCREEN_INVENTORY.md §5). Not a Drawer — that is a separate,
 * deliberate pattern to be added when a page needs it.
 *
 * Uses the same `useFocusTrap` hook Drawer.jsx already established
 * (P8.2 accessibility review: Modal had `role="dialog"`/`aria-modal`/
 * Escape-to-close but, unlike Drawer, no focus trap or initial/restore
 * focus management — every create/edit form dialog and ConfirmDialog
 * is backed by this component, so a keyboard user could previously Tab
 * out of any of them into the page behind).
 */
function Modal({ open, onClose, title, children, footer, className = '' }) {
  const panelRef = useRef(null);
  useFocusTrap(open, onClose, panelRef);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative w-full max-w-lg rounded-xl bg-surface-container-lowest shadow-2xl',
          className,
        )}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
            <h2 className="text-lg font-semibold text-primary">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="rounded-full p-1 text-on-surface-variant hover:bg-surface-container"
            >
              <Icon name="close" />
            </button>
          </div>
        )}
        <div className="px-6 py-4">{children}</div>
        {footer && (
          <div className="flex justify-end gap-3 border-t border-outline-variant px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
