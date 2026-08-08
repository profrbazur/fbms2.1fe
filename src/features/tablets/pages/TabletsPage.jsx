import { useMemo, useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Table from '../../../components/ui/Table.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import Pagination from '../../../components/ui/Pagination.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../../components/common/ConfirmDialog.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import { useTablets } from '../hooks/useTablets.js';
import { useActiveDepartments } from '../hooks/useActiveDepartments.js';
import { useLocations } from '../hooks/useLocations.js';
import { updateTablet } from '../api/tabletsApi.js';
import { STATUS_FILTER_OPTIONS } from '../constants/index.js';
import TabletFormModal from '../components/TabletFormModal.jsx';
import RegenerateTokenDialog from '../components/RegenerateTokenDialog.jsx';
import CopyTokenButton from '../components/CopyTokenButton.jsx';

function formatLastSeen(lastSeen) {
  if (!lastSeen) return 'Never';
  return new Date(lastSeen).toLocaleString();
}

/**
 * Conversion of rawhtml/tablets.html. The raw HTML has no "Register
 * Tablet" form at all (see docs/SCREEN_INVENTORY.md #8 — the button has
 * no target) and no Assigned Survey data source exists yet (Surveys is a
 * future phase), so this page adds a real Register/Edit dialog
 * (TabletFormModal) and drops the "Assigned Survey" column in favor of
 * Department/Location — both designed fresh using this project's
 * established design system (Card/Table/Badge/Modal/ConfirmDialog),
 * following the same page shape as PersonnelPage/OrganizationPage.
 */
function TabletsPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'super_admin';

  const { departments } = useActiveDepartments();
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const { locations: filterLocations } = useLocations(canManage ? departmentFilter : undefined);

  const filters = canManage
    ? { departmentId: departmentFilter, locationId: locationFilter, isActive: statusFilter, search }
    : { locationId: locationFilter, search };

  const { tablets, pagination, page, setPage, isLoading, error, reload } = useTablets(filters);

  const departmentNameById = useMemo(
    () => Object.fromEntries(departments.map((department) => [department._id, department.name])),
    [departments],
  );
  const locationNameById = useMemo(
    () => Object.fromEntries(filterLocations.map((location) => [location._id, location.name])),
    [filterLocations],
  );

  const [formState, setFormState] = useState({ open: false, tablet: null });
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [regenerateTarget, setRegenerateTarget] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  function openCreateModal() {
    setFormState({ open: true, tablet: null });
  }

  function openEditModal(tabletRecord) {
    setFormState({ open: true, tablet: tabletRecord });
  }

  function closeModal() {
    setFormState({ open: false, tablet: null });
  }

  function handleSaved() {
    closeModal();
    reload();
  }

  function handleRegenerated() {
    reload();
  }

  async function handleActivate(tabletRecord) {
    setActionError('');
    try {
      await updateTablet(tabletRecord._id, { isActive: true });
      reload();
    } catch {
      setActionError('Unable to activate this tablet. Please try again.');
    }
  }

  async function confirmDeactivate() {
    if (!deactivateTarget) return;
    setIsSubmittingAction(true);
    setActionError('');

    try {
      await updateTablet(deactivateTarget._id, { isActive: false });
      setDeactivateTarget(null);
      reload();
    } catch (deactivateException) {
      setActionError(
        deactivateException.response?.data?.message || 'Unable to deactivate this tablet.',
      );
    } finally {
      setIsSubmittingAction(false);
    }
  }

  const columns = [
    {
      key: 'deviceCode',
      header: 'Device Code',
      render: (row) => <span className="font-mono text-xs font-bold text-primary">{row.deviceCode}</span>,
    },
    { key: 'deviceName', header: 'Tablet Name' },
    {
      key: 'department',
      header: 'Department',
      render: (row) => departmentNameById[row.departmentId] || '—',
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => locationNameById[row.locationId] || '—',
    },
    {
      key: 'activationToken',
      header: 'Activation Token',
      render: (row) => (
        <div className="flex items-center gap-1">
          <span className="font-mono text-xs">{row.activationToken}</span>
          <CopyTokenButton token={row.activationToken} label={`Copy activation token for ${row.deviceName}`} />
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'lastSeen',
      header: 'Last Seen',
      align: 'center',
      render: (row) => <span className="text-sm text-on-surface-variant">{formatLastSeen(row.lastSeen)}</span>,
    },
  ];

  if (canManage) {
    columns.push({
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            aria-label={`Edit ${row.deviceName}`}
            className="rounded-md p-1.5 text-primary hover:bg-primary-container/10"
          >
            <Icon name="edit" />
          </button>
          <button
            type="button"
            onClick={() => setRegenerateTarget(row)}
            aria-label={`Regenerate activation token for ${row.deviceName}`}
            className="rounded-md p-1.5 text-secondary hover:bg-surface-container-high"
          >
            <Icon name="autorenew" />
          </button>
          {row.isActive ? (
            <button
              type="button"
              onClick={() => setDeactivateTarget(row)}
              aria-label={`Deactivate ${row.deviceName}`}
              className="rounded-md p-1.5 text-error hover:bg-error-container/30"
            >
              <Icon name="block" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleActivate(row)}
              aria-label={`Activate ${row.deviceName}`}
              className="rounded-md p-1.5 text-on-tertiary-container hover:bg-on-tertiary-container/20"
            >
              <Icon name="check_circle" />
            </button>
          )}
        </div>
      ),
    });
  }

  return (
    <div>
      <PageTitle
        title="Tablets Management"
        description="Configure and monitor feedback collection devices across campus."
      />

      <Card className="overflow-hidden">
        <div className="p-6">
          <SectionHeader
            title="Tablets"
            description={
              canManage
                ? 'Manage feedback-collection tablets across departments.'
                : 'Tablets in your assigned department.'
            }
            actions={
              canManage ? (
                <Button size="sm" onClick={openCreateModal}>
                  <Icon name="add_circle" /> Register Tablet
                </Button>
              ) : null
            }
          />

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1">
              <Input
                aria-label="Search tablets by name, code, or serial number"
                placeholder="Search by name, code, or serial number..."
                leadingIcon="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {canManage && (
              <Select
                aria-label="Filter by department"
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setLocationFilter('');
                }}
                className="w-48"
              >
                <option value="">All Departments</option>
                {departments.map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.name}
                  </option>
                ))}
              </Select>
            )}
            <Select
              aria-label="Filter by location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-48"
            >
              <option value="">All Locations</option>
              {filterLocations.map((location) => (
                <option key={location._id} value={location._id}>
                  {location.name}
                </option>
              ))}
            </Select>
            {canManage && (
              <Select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-40"
              >
                {STATUS_FILTER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            )}
          </div>

          {actionError && (
            <p role="alert" className="mb-4 rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
              {actionError}
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="px-6 pb-6">
            <SkeletonTable rows={5} columns={columns.length} />
          </div>
        ) : error ? (
          <div className="px-6 pb-6">
            <ErrorState description="Unable to load tablets." onRetry={reload} />
          </div>
        ) : tablets.length === 0 ? (
          <div className="px-6 pb-6">
            <EmptyState
              icon="tablet_android"
              title="No tablets found"
              description={
                search || departmentFilter || locationFilter || statusFilter
                  ? 'No tablets match your filters.'
                  : 'No tablets have been registered yet.'
              }
            />
          </div>
        ) : (
          <>
            <Table columns={columns} rows={tablets} rowKey="_id" />
            {pagination.pages > 1 && (
              <Pagination page={page} totalPages={pagination.pages} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>

      <TabletFormModal
        open={formState.open}
        tablet={formState.tablet}
        departments={departments}
        onClose={closeModal}
        onSaved={handleSaved}
      />

      <RegenerateTokenDialog
        open={Boolean(regenerateTarget)}
        tablet={regenerateTarget}
        onClose={() => setRegenerateTarget(null)}
        onRegenerated={handleRegenerated}
      />

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={confirmDeactivate}
        title="Deactivate tablet?"
        description={
          deactivateTarget ? `"${deactivateTarget.deviceName}" will be marked inactive.` : ''
        }
        confirmLabel={isSubmittingAction ? 'Deactivating…' : 'Deactivate'}
      />
    </div>
  );
}

export default TabletsPage;
