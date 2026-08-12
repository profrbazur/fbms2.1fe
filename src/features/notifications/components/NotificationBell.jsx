import { useEffect, useRef, useState } from 'react';
import Icon from '../../../components/ui/Icon.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import InlineLoader from '../../../components/common/InlineLoader.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useNotifications } from '../hooks/useNotifications.js';

const SEVERITY_LABEL = { warning: 'Warning', danger: 'Attention' };

/**
 * V2.10 — activates the TopBar's previously-placeholder bell into a
 * compact, anchored dropdown (not a full drawer/page — this project's
 * "smallest coherent UI" scope decision, backend/docs/v2/
 * V2_FUTURE_ROADMAP.md). Notifications are derived and re-fetched on the
 * same 30s poll `useLiveMonitoringSummary` already uses — nothing here is
 * persisted, so there is no read/unread state to track server-side.
 *
 * Seen-state decision (documented per this phase's own instruction):
 * the dot indicator simply means "active notifications currently exist"
 * (`counts.total > 0`) — no localStorage-based per-notification seen
 * tracking was added. The instructions explicitly sanction this simpler
 * fallback when localStorage read-state "adds unnecessary complexity";
 * given a derived, non-persisted notification's `id` isn't guaranteed
 * stable in a way worth reconciling against a client-side seen-list (a
 * condition disappearing and reappearing between polls is a normal,
 * expected outcome of the derived model, not something a user needs to
 * "re-see"), the simpler option was chosen deliberately, not by default.
 */
function NotificationBell() {
  const { notifications, counts, isLoading, error } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') setIsOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const hasActiveNotifications = counts.total > 0;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high"
      >
        <Icon name="notifications" />
        {hasActiveNotifications && (
          <span
            aria-label={`${counts.total} active notification${counts.total === 1 ? '' : 's'}`}
            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-error"
          />
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-outline-variant bg-surface shadow-lg"
        >
          <div className="border-b border-outline-variant px-4 py-3">
            <p className="text-sm font-semibold text-on-surface">Notifications</p>
          </div>

          <div className="max-h-96 overflow-y-auto p-2">
            {isLoading ? (
              <div className="p-4">
                <InlineLoader label="Loading notifications…" />
              </div>
            ) : error ? (
              <div className="p-4 text-sm text-on-surface-variant">Unable to load notifications.</div>
            ) : notifications.length === 0 ? (
              <EmptyState icon="notifications" title="No active notifications" description="You're all caught up." />
            ) : (
              <ul className="space-y-1">
                {notifications.map((notification) => (
                  <li key={notification.id} className="rounded-lg p-3 hover:bg-surface-container-high">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-on-surface">{notification.title}</p>
                      <Badge variant={notification.severity}>{SEVERITY_LABEL[notification.severity] ?? notification.severity}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-on-surface-variant">{notification.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
