import { useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Tabs from '../../../components/ui/Tabs.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import UniversityProfileSection from '../components/UniversityProfileSection.jsx';
import DepartmentsSection from '../components/DepartmentsSection.jsx';
import BuildingsSection from '../components/BuildingsSection.jsx';
import LocationsSection from '../components/LocationsSection.jsx';
import ServiceTypesSection from '../components/ServiceTypesSection.jsx';

const TABS = [
  { key: 'profile', label: 'University Profile' },
  { key: 'departments', label: 'Departments' },
  { key: 'buildings', label: 'Buildings' },
  { key: 'locations', label: 'Locations' },
  { key: 'serviceTypes', label: 'Service Types' },
];

/**
 * Conversion of rawhtml/organization.html, expanded per this phase's
 * approved scope beyond the raw HTML's single department table: a
 * University Profile tab (OrganizationSettings) and a Locations tab
 * were added because the raw HTML's "Building"/"Floor" fields map to
 * the separate Location entity in docs/DATA_MODEL.md, not Department —
 * see docs/SCREEN_INVENTORY.md §6's Data Mapping finding.
 */
function OrganizationPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'super_admin';
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div>
      <PageTitle
        title="Organization Management"
        description="Institutional profile, departments, buildings, and locations."
      />

      <Tabs tabs={TABS} activeKey={activeTab} onChange={setActiveTab} />

      <div className="mt-6" role="tabpanel" id={`tabpanel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
        {activeTab === 'profile' && <UniversityProfileSection canEdit={canManage} />}
        {activeTab === 'departments' && <DepartmentsSection canManage={canManage} />}
        {activeTab === 'buildings' && <BuildingsSection canManage={canManage} />}
        {activeTab === 'locations' && <LocationsSection canManage={canManage} />}
        {activeTab === 'serviceTypes' && <ServiceTypesSection canManage={canManage} />}
      </div>
    </div>
  );
}

export default OrganizationPage;
