import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { navigationConfig } from '../../config/navigation.js';
import { sidebarWidth } from '../../config/theme.js';
import { useSidebar } from '../../hooks/useSidebar.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useAuth } from '../../hooks/useAuth.js';
import Icon from '../ui/Icon.jsx';
import { cn } from '../../utils/cn.js';

function isChildActive(item, pathname) {
  return item.children?.some((child) => pathname.startsWith(child.path));
}

function isVisibleForRole(item, role) {
  return !item.roles || item.roles.includes(role);
}

function NavGroup({ item, collapsed, pathname, role }) {
  const [open, setOpen] = useState(() => isChildActive(item, pathname));
  const visibleChildren = item.children.filter((child) => isVisibleForRole(child, role));

  if (visibleChildren.length === 0) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-on-primary/80 transition-colors hover:bg-primary-container/50',
          isChildActive(item, pathname) && 'text-on-primary font-semibold',
        )}
      >
        <Icon name={item.icon} />
        {!collapsed && <span className="flex-1 text-left">{item.title}</span>}
        {!collapsed && (
          <Icon
            name="expand_more"
            className={cn('text-base transition-transform', !open && '-rotate-90')}
          />
        )}
      </button>

      {!collapsed && open && (
        <div className="ml-9 mt-1 space-y-1 border-l border-on-primary/10 pl-3">
          {visibleChildren.map((child) => (
            <NavLink
              key={child.path}
              to={child.path}
              className={({ isActive }) =>
                cn(
                  'block rounded-lg px-3 py-1.5 text-sm text-on-primary/70 hover:bg-primary-container/50 hover:text-on-primary',
                  isActive && 'bg-primary-fixed/10 font-semibold text-primary-fixed',
                )
              }
            >
              {child.title}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Renders entirely from navigationConfig — no hardcoded menu items.
 * Items/children declaring `roles` are hidden from any other role (see
 * navigation.js) — a targeted visibility filter, not a general
 * permissions system.
 */
function Sidebar() {
  const { collapsed, mobileOpen, closeMobile } = useSidebar();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { pathname } = useLocation();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const role = user?.role;

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const showCollapsed = isDesktop && collapsed;
  const width = showCollapsed ? sidebarWidth.collapsed : sidebarWidth.expanded;

  return (
    <>
      {!isDesktop && mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-on-surface/40"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <aside
        style={{ width }}
        className={cn(
          'fixed left-0 top-0 z-50 flex h-screen flex-col overflow-hidden bg-primary py-6 transition-transform duration-200',
          !isDesktop && !mobileOpen && '-translate-x-full',
        )}
      >
        <div className="mb-6 flex items-center gap-3 px-6">
          <div className="flex h-10 w-10 min-w-10 items-center justify-center rounded-lg bg-white font-bold text-primary">
            F
          </div>
          {!showCollapsed && (
            <div className="min-w-0">
              <p className="truncate font-semibold text-on-primary">FBMS</p>
              <p className="truncate text-xs text-on-primary/60">
                Feedback Management
              </p>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4">
          {navigationConfig
            .filter((item) => isVisibleForRole(item, role))
            .map((item) =>
              item.children ? (
                <NavGroup
                  key={item.title}
                  item={item}
                  collapsed={showCollapsed}
                  pathname={pathname}
                  role={role}
                />
              ) : (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-on-primary/80 transition-colors hover:bg-primary-container/50',
                      isActive && 'bg-primary-fixed/10 font-semibold text-primary-fixed',
                    )
                  }
                >
                  <Icon name={item.icon} />
                  {!showCollapsed && <span>{item.title}</span>}
                </NavLink>
              ),
            )}
        </nav>

        <div className="border-t border-on-primary/10 px-4 pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-on-primary/80 hover:bg-primary-container/50"
          >
            <Icon name="logout" />
            {!showCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
