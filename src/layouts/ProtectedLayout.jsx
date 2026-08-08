import AppLayout from './AppLayout.jsx';

/**
 * Route-level element for authenticated pages. This is the intended
 * insertion point for an auth guard (redirect to /login when
 * unauthenticated) once authentication exists — intentionally not
 * implemented yet (P1.0 scope explicitly excludes authentication).
 */
function ProtectedLayout() {
  return <AppLayout />;
}

export default ProtectedLayout;
