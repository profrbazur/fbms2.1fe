import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import PublicRoute from './PublicRoute.jsx';
import RequireRole from './RequireRole.jsx';
import ProtectedLayout from '../layouts/ProtectedLayout.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import FullPageLoader from '../components/common/FullPageLoader.jsx';

import LoginPage from '../features/auth/LoginPage.jsx';
import FeedbackPage from '../features/feedback/index.js';
import LiveMonitoringPage from '../features/live-monitoring/index.js';
import ServiceSessionsPage from '../features/service-sessions/index.js';
import OrganizationPage from '../features/organization/index.js';
import PersonnelPage from '../features/personnel/index.js';
import TabletsPage from '../features/tablets/index.js';
import SurveysPage from '../features/surveys/index.js';
import SettingsPage from '../features/settings/index.js';
import RolesPermissionsPage from '../features/settings/RolesPermissionsPage.jsx';
import AuditLogsPage from '../features/audit/index.js';

import NotFoundPage from '../components/common/errors/NotFoundPage.jsx';
import ServerErrorPage from '../components/common/errors/ServerErrorPage.jsx';
import UnauthorizedPage from '../components/common/errors/UnauthorizedPage.jsx';
import ForbiddenPage from '../components/common/errors/ForbiddenPage.jsx';

// Dashboard and Reports (P7.1) are the only two pages that pull in
// `recharts` (ADR-037) — route-level lazy loading keeps it out of the
// initial application bundle (this phase's explicit "so recharts is not
// part of the initial application bundle" instruction) without changing
// either page's own behavior; every other route stays eagerly imported.
const DashboardPage = lazy(() => import('../features/dashboard/index.js'));
const ReportsPage = lazy(() => import('../features/reports/index.js'));

// V2.9 — Advanced Analytics reuses several Reports/Dashboard chart
// components (recharts) directly (see features/analytics/components/),
// so it gets the identical route-level lazy-loading treatment for the
// same reason as Dashboard/Reports above (ADR-037/ADR-042).
const AnalyticsPage = lazy(() => import('../features/analytics/index.js'));

// Developer Portal (P9.2) pulls in `mermaid` for its flow diagrams —
// a very large dependency (every diagram type mermaid supports, not
// just the flowchart/sequence ones this page actually uses) — so it
// gets the same route-level lazy-loading treatment as Dashboard/Reports
// above, for the identical reason (ADR-042): keep it out of the
// initial application bundle.
const DeveloperPortalPage = lazy(() => import('../features/developer-portal/index.js'));

/**
 * Route table derived from docs/SCREEN_INVENTORY.md. Every route is now
 * a real, fully implemented page (as of P8.1's Audit Logs) except
 * Roles & Permissions, which remains the P1.0 "Coming Soon" placeholder
 * pending the explicit custom-RBAC-vs-fixed-3-role product decision
 * that page's own component doc comment describes — see
 * docs/SCREEN_INVENTORY.md #13. ProtectedRoute/PublicRoute gate access
 * based on AuthContext; RequireRole additionally gates Audit Logs to
 * Super Admin only, and (V2.2) Settings away from the global read-only
 * Senior Leadership role (backend remains the authoritative enforcement
 * point regardless); error pages (401/403/500) stay outside
 * PublicRoute so an already-authenticated user can still see them.
 */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<PublicLayout />}>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>
        <Route path="/401" element={<UnauthorizedPage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="/500" element={<ServerErrorPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedLayout />}>
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={<FullPageLoader label="Loading dashboard…" />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route path="/operations/feedback" element={<FeedbackPage />} />
          <Route path="/operations/live-monitoring" element={<LiveMonitoringPage />} />
          <Route path="/operations/service-sessions" element={<ServiceSessionsPage />} />
          <Route path="/master-data/organization" element={<OrganizationPage />} />
          <Route path="/master-data/personnel" element={<PersonnelPage />} />
          <Route path="/master-data/tablets" element={<TabletsPage />} />
          <Route path="/master-data/surveys" element={<SurveysPage />} />
          <Route
            path="/reports"
            element={
              <Suspense fallback={<FullPageLoader label="Loading reports…" />}>
                <ReportsPage />
              </Suspense>
            }
          />
          <Route
            path="/analytics"
            element={
              <Suspense fallback={<FullPageLoader label="Loading analytics…" />}>
                <AnalyticsPage />
              </Suspense>
            }
          />
          <Route
            path="/administration/settings"
            element={
              <RequireRole roles={['super_admin', 'department_head', 'personnel']}>
                <SettingsPage />
              </RequireRole>
            }
          />
          <Route
            path="/administration/audit-logs"
            element={
              <RequireRole roles={['super_admin']}>
                <AuditLogsPage />
              </RequireRole>
            }
          />
          <Route
            path="/administration/roles-permissions"
            element={<RolesPermissionsPage />}
          />
          <Route
            path="/administration/developer-portal"
            element={
              <Suspense fallback={<FullPageLoader label="Loading developer portal…" />}>
                <DeveloperPortalPage />
              </Suspense>
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
