import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Shared focus-trap behavior for any full-screen overlay dialog
 * (Drawer, Modal): captures the previously-focused element, moves
 * focus into the panel on open, traps Tab/Shift+Tab inside it, calls
 * `onClose` on Escape, and restores focus to the trigger on close.
 * Extracted from Drawer.jsx (P4.0) — which fixed exactly this gap for
 * itself — when Modal.jsx (used by every create/edit form dialog and
 * ConfirmDialog) was found in a P8.2 accessibility review to still lack
 * it, matching the same "focus escapes the dialog while open" gap
 * Drawer's own header comment describes fixing.
 */
export function useFocusTrap(open, onClose, panelRef) {
  const previouslyFocusedRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    previouslyFocusedRef.current = document.activeElement;
    const panel = panelRef.current;
    const firstFocusable = panel?.querySelector(FOCUSABLE_SELECTOR);
    firstFocusable?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = Array.from(panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocusedRef.current?.focus?.();
    };
  }, [open, onClose, panelRef]);
}
