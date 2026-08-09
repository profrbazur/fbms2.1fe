import { useMemo, useState } from 'react';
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
import { useDepartments } from '../hooks/useDepartments.js';
import { useBuildings } from '../hooks/useBuildings.js';
import { useLocations } from '../hooks/useLocations.js';
import { updateLocation } from '../api/locationsApi.js';
import { STATUS_FILTER_OPTIONS } from '../constants/index.js';
import LocationFormModal from './LocationFormModal.jsx';

function LocationsSection({ canManage }) {
  const { departments } = useDepartments('true');
  const { buildings } = useBuildings('true');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const filters = canManage
    ? { departmentId: departmentFilter, buildingId: buildingFilter, isActive: statusFilter, search }
    : { search };

  const { locations, pagination, page, setPage, isLoading, error, reload } = useLocations(filters);

  const departmentNameById = useMemo(
    () => Object.fromEntries(departments.map((department) => [department._id, department.name])),
    [departments],
  );
  const buildingNameById = useMemo(
    () => Object.fromEntries(buildings.map((building) => [building._id, building.name])),
    [buildings],
  );

  const [formState, setFormState] = useState({ open: false, location: null });
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);

  function openCreateModal() {
    setFormState({ open: true, location: null });
  }

  function openEditModal(location) {
    setFormState({ open: true, location });
  }

  function closeModal() {
    setFormState({ open: false, location: null });
  }

  function handleSaved() {
    closeModal();
    reload();
  }

  async function handleActivate(location) {
    setStatusError('');
    try {
      await updateLocation(location._id, { isActive: true });
      reload();
    } catch {
      setStatusError('Unable to activate this location. Please try again.');
    }
  }

  async function confirmDeactivate() {
    if (!statusTarget) return;
    setIsTogglingStatus(true);
    setStatusError('');

    try {
      await updateLocation(statusTarget._id, { isActive: false });
      setStatusTarget(null);
      reload();
    } catch (deactivateException) {
      setStatusError(
        deactivateException.response?.data?.message || 'Unable to deactivate this location.',
      );
    } finally {
      setIsTogglingStatus(false);
    }
  }

  const columns = [
    { key: 'code', header: 'Code', render: (row) => <span className="font-bold text-primary">{row.code}</span> },
    { key: 'name', header: 'Location Name' },
    {
      key: 'department',
      header: 'Department',
      render: (row) => departmentNameById[row.departmentId] || '—',
    },
    {
      key: 'building',
      header: 'Building',
      render: (row) => buildingNameById[row.buildingId] || '—',
    },
    { key: 'description', header: 'Description', render: (row) => row.description || '—' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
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
            aria-label={`Edit ${row.name}`}
            className="rounded-md p-1.5 text-primary hover:bg-primary-container/10"
          >
            <Icon name="edit" />
          </button>
          {row.isActive ? (
            <button
              type="button"
              onClick={() => setStatusTarget(row)}
              aria-label={`Deactivate ${row.name}`}
              className="rounded-md p-1.5 text-error hover:bg-error-container/30"
            >
              <Icon name="block" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleActivate(row)}
              aria-label={`Activate ${row.name}`}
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
    <Card className="overflow-hidden">
      <div className="p-6">
        <SectionHeader
          title="Locations"
          description={
            canManage
              ? 'Service areas and locations mapped to each department.'
              : 'Active locations for your assigned department.'
          }
          actions={
            canManage ? (
              <Button size="sm" onClick={openCreateModal}>
                <Icon name="add" /> Add Location
              </Button>
            ) : null
          }
        />

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Input
              aria-label="Search locations by name or code"
              placeholder="Search by name or code..."
              leadingIcon="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {canManage && (
            <>
              <Select
                aria-label="Filter by department"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-48"
              >
                <option value="">All Departments</option>
                {departments.map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.name}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Filter by building"
                value={buildingFilter}
                onChange={(e) => setBuildingFilter(e.target.value)}
                className="w-48"
              >
                <option value="">All Buildings</option>
                {buildings.map((building) => (
                  <option key={building._id} value={building._id}>
                    {building.name}
                  </option>
                ))}
              </Select>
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
            </>
          )}
        </div>

        {statusError && (
          <p role="alert" className="mb-4 rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
            {statusError}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="px-6 pb-6">
          <SkeletonTable rows={4} columns={columns.length} />
        </div>
      ) : error ? (
        <div className="px-6 pb-6">
          <ErrorState description="Unable to load locations." onRetry={reload} />
        </div>
      ) : locations.length === 0 ? (
        <div className="px-6 pb-6">
          <EmptyState
            icon="location_on"
            title="No locations found"
            description={
              search || departmentFilter || buildingFilter || statusFilter
                ? 'No locations match your filters.'
                : 'No locations have been created yet.'
            }
          />
        </div>
      ) : (
        <>
          <Table columns={columns} rows={locations} rowKey="_id" />
          {pagination.pages > 1 && (
            <Pagination page={page} totalPages={pagination.pages} onPageChange={setPage} />
          )}
        </>
      )}

      <LocationFormModal
        open={formState.open}
        location={formState.location}
        departments={departments}
        buildings={buildings}
        onClose={closeModal}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={confirmDeactivate}
        title="Deactivate location?"
        description={
          statusTarget ? `"${statusTarget.name}" will be marked inactive.` : ''
        }
        confirmLabel={isTogglingStatus ? 'Deactivating…' : 'Deactivate'}
      />
    </Card>
  );
}

export default LocationsSection;
