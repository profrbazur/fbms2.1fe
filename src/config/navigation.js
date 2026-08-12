/**
 * Single source of truth for the Sidebar's navigation tree.
 * Sidebar renders entirely from this array — no hardcoded menu items.
 *
 * Shape:
 * {
 *   title: string,
 *   icon?: string,        // Material Symbols Outlined ligature name
 *   path?: string,        // omit when the item only groups `children`
 *   roles?: string[],     // omit to show to every authenticated role
 *   children?: NavItem[],
 * }
 *
 * Structure mirrors docs/SCREEN_INVENTORY.md §3 (Sidebar Inventory).
 * Role-based filtering was intentionally deferred at P1.0 ("not applied
 * yet") pending a real role-restricted page to justify it — P8.1's
 * Audit Logs (Super Admin only, see docs/API_CONTRACT.md) is that page.
 * `roles` is a targeted per-item visibility filter, not a general
 * permissions system — Roles & Permissions CRUD remains explicitly out
 * of scope (see docs/PROJECT_SCOPE.md).
 */
export const navigationConfig = [
  {
    title: 'Dashboard',
    icon: 'dashboard',
    path: '/dashboard',
  },
  {
    title: 'Operations',
    icon: 'monitoring',
    children: [
      { title: 'Feedback', path: '/operations/feedback' },
      { title: 'Live Monitoring', path: '/operations/live-monitoring' },
      { title: 'Service Sessions', path: '/operations/service-sessions' },
    ],
  },
  {
    title: 'Master Data',
    icon: 'database',
    children: [
      { title: 'Organization', path: '/master-data/organization' },
      { title: 'Personnel', path: '/master-data/personnel' },
      { title: 'Tablets', path: '/master-data/tablets' },
      { title: 'Surveys', path: '/master-data/surveys' },
    ],
  },
  {
    title: 'Reports',
    icon: 'assessment',
    path: '/reports',
  },
  {
    title: 'Analytics',
    icon: 'query_stats',
    path: '/analytics',
  },
  {
    title: 'Administration',
    icon: 'admin_panel_settings',
    children: [
      { title: 'Roles & Permissions', path: '/administration/roles-permissions' },
      { title: 'Audit Logs', path: '/administration/audit-logs', roles: ['super_admin'] },
      { title: 'Developer Portal', path: '/administration/developer-portal' },
      // V2.2: Senior Leadership is global read-only and must not receive
      // administrative Settings functionality (see
      // backend/docs/v2/V2_2_SENIOR_LEADERSHIP.md) — unlike every other
      // nav item, Settings is excluded outright rather than shown
      // read-only, since it holds no reads that role's read list covers.
      { title: 'Settings', path: '/administration/settings', roles: ['super_admin', 'department_head', 'personnel'] },
    ],
  },
];

/**
 * Extra path -> label entries for routes that intentionally do not
 * appear in the Sidebar (dynamic detail routes, auth, error pages).
 * Consumed by Breadcrumb alongside the flattened navigationConfig.
 */
export const extraRouteLabels = {
  '/login': 'Login',
};

export function flattenNavigation() {
  const flattened = {};

  navigationConfig.forEach((item) => {
    if (item.path) {
      flattened[item.path] = item.title;
    }
    item.children?.forEach((child) => {
      flattened[child.path] = child.title;
    });
  });

  return { ...flattened, ...extraRouteLabels };
}
