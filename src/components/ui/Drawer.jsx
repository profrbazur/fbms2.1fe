import { useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';
import { cn } from '../../utils/cn.js';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';

/**
 * Right-side sliding panel for long/structured forms (e.g. the Survey
 * Builder's details-plus-questions editor), a deliberate second
 * pattern alongside Modal for short forms — see
 * docs/SCREEN_INVENTORY.md §5's "Modal vs. Drawer inconsistency"
 * finding and §4's note that Surveys' own drawer lacked
 * `role="dialog"`/`aria-modal`/a focus trap and had inconsistent
 * Escape-key handling versus the rest of the app. This component fixes
 * both gaps once, centrally, rather than per-page. The focus-trap
 * behavior itself lives in the shared `useFocusTrap` hook (P8.2 — Modal
 * needed the identical behavior; see its own header comment).
 */
function Drawer({ open, onClose, title, description, children, footer, className = '' }) {
  const panelRef = useRef(null);
  useFocusTrap(open, onClose, panelRef);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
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
          'relative flex h-screen w-full max-w-2xl flex-col bg-surface-container-lowest shadow-2xl',
          className,
        )}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-outline-variant bg-primary px-6 py-4 text-on-primary">
            <div>
              <h2 className="text-lg font-semibold">{title}</h2>
              {description && <p className="text-sm text-on-primary/70">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="rounded-full p-1 hover:bg-white/10"
            >
              <Icon name="close" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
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

export default Drawer;
