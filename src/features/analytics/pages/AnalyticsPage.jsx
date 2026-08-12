import { useAuth } from '../../../hooks/useAuth.js';
import InstitutionAnalyticsView from '../components/InstitutionAnalyticsView.jsx';
import OfficeAnalyticsView from '../components/OfficeAnalyticsView.jsx';
import PersonalAnalyticsView from '../components/PersonalAnalyticsView.jsx';

/**
 * V2.9 — role-aware view selection, the same "thin role check ahead of
 * hooks" wrapper pattern DashboardPage (V2.2) already established: each
 * branch is its own component with its own fixed hook order, so this
 * wrapper itself calls no hook beyond `useAuth` and never violates
 * react-hooks/rules-of-hooks.
 */
function AnalyticsPage() {
  const { user } = useAuth();

  if (user?.role === 'department_head') {
    return <OfficeAnalyticsView />;
  }

  if (user?.role === 'personnel') {
    return <PersonalAnalyticsView />;
  }

  return <InstitutionAnalyticsView />;
}

export default AnalyticsPage;
