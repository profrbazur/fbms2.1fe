import ComingSoonPage from '../../components/common/ComingSoonPage.jsx';

/**
 * Lives under features/settings (not its own top-level feature) because
 * it is an Administration-group concern alongside Settings and Audit
 * Logs. Its real implementation is held pending the scope decision
 * documented in docs/SCREEN_INVENTORY.md (custom-RBAC vs. the fixed
 * 3-role model in docs/PROJECT_SCOPE.md).
 */
function RolesPermissionsPage() {
  return <ComingSoonPage title="Roles & Permissions" />;
}

export default RolesPermissionsPage;
