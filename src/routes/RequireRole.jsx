import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

/**
 * Route-level role gate for pages restricted to a subset of roles (e.g.
 * Audit Logs — Super Admin only, see docs/API_CONTRACT.md's
 * Authorization section for P8.1). Nested inside ProtectedRoute, so
 * `user` is always already resolved here. The backend remains the
 * authoritative enforcement point (every audit-logs request is
 * independently role-checked server-side) — this only prevents an
 * unauthorized role from seeing the page shell before its first API
 * call would 403.
 */
function RequireRole({ roles, children }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return children;
}

export default RequireRole;
