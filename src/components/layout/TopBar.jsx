import { useNavigate } from 'react-router-dom';
import { useSidebar } from '../../hooks/useSidebar.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useAuth } from '../../hooks/useAuth.js';
import Icon from '../ui/Icon.jsx';
import Breadcrumb from './Breadcrumb.jsx';
import { NotificationBell } from '../../features/notifications/index.js';

const ROLE_LABELS = {
  super_admin: 'Super Administrator',
  department_head: 'Department Head',
  personnel: 'Personnel',
};

function initialsFor(displayName = '') {
  return (
    displayName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?'
  );
}

/**
 * Sticky top bar. User identity and logout are wired to AuthContext
 * (P2.0). V2.10 activates the bell into a derived, read-only
 * notifications dropdown (NotificationBell) — see
 * frontend/docs/v2/V2_FUTURE_ROADMAP.md.
 */
function TopBar() {
  const { toggleCollapsed, toggleMobileOpen } = useSidebar();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-outline-variant bg-surface px-4 shadow-sm md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={isDesktop ? toggleCollapsed : toggleMobileOpen}
          aria-label="Toggle navigation"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-high"
        >
          <Icon name="menu" />
        </button>
        <Breadcrumb />
      </div>

      <div className="flex items-center gap-4">
        <NotificationBell />

        <div className="h-8 w-px bg-outline-variant" />

        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-on-primary-container">
            {initialsFor(user?.displayName)}
          </div>
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-on-surface">
              {user?.displayName ?? 'Unknown User'}
            </p>
            <p className="text-xs uppercase tracking-wide text-on-surface-variant">
              {ROLE_LABELS[user?.role] ?? user?.role}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Logout"
          onClick={handleLogout}
          className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high"
        >
          <Icon name="logout" />
        </button>
      </div>
    </header>
  );
}

export default TopBar;
