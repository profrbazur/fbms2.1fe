import { useMemo, useState } from 'react';
import Card from '../../../components/ui/Card.jsx';
import Table from '../../../components/ui/Table.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../../components/common/ConfirmDialog.jsx';
import { useBuildings } from '../hooks/useBuildings.js';
import { updateBuilding } from '../api/buildingsApi.js';
import { STATUS_FILTER_OPTIONS } from '../constants/index.js';
import BuildingFormModal from './BuildingFormModal.jsx';

/**
 * V2.3 — Building management, mirroring DepartmentsSection's exact
 * pattern (docs/v2/V2_3_BUILDING_LOCATION_UI.md: "Add Building
 * management using existing CRUD patterns"). canManage is Super-Admin
 * only, the same flag OrganizationPage already passes to
 * Departments/Locations — Senior Leadership, Department Head, and
 * Personnel all get the read-only view, matching the backend's
 * authorization (POST/PATCH are super_admin only).
 */
function BuildingsSection({ canManage }) {
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const { buildings, isLoading, error, reload } = useBuildings(statusFilter);

  const [formState, setFormState] = useState({ open: false, building: null });
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);

  const filteredBuildings = useMemo(() => {
    if (!search.trim()) return buildings;
    const query = search.trim().toLowerCase();
    return buildings.filter(
      (building) =>
        building.name.toLowerCase().includes(query) ||
        building.code.toLowerCase().includes(query),
    );
  }, [buildings, search]);

  function openCreateModal() {
    setFormState({ open: true, building: null });
  }

  function openEditModal(building) {
    setFormState({ open: true, building });
  }

  function closeModal() {
    setFormState({ open: false, building: null });
  }

  function handleSaved() {
    closeModal();
    reload();
  }

  function requestDeactivate(building) {
    setStatusError('');
    setStatusTarget(building);
  }

  async function handleActivate(building) {
    setStatusError('');
    try {
      await updateBuilding(building._id, { isActive: true });
      reload();
    } catch {
      setStatusError('Unable to activate this building. Please try again.');
    }
  }

  async function confirmDeactivate() {
    if (!statusTarget) return;
    setIsTogglingStatus(true);
    setStatusError('');

    try {
      await updateBuilding(statusTarget._id, { isActive: false });
      setStatusTarget(null);
      reload();
    } catch (deactivateException) {
      setStatusError(
        deactivateException.response?.data?.message ||
          'Unable to deactivate this building.',
      );
    } finally {
      setIsTogglingStatus(false);
    }
  }

  const columns = [
    { key: 'code', header: 'Building Code', render: (row) => <span className="font-bold text-primary">{row.code}</span> },
    { key: 'name', header: 'Building Name' },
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
              onClick={() => requestDeactivate(row)}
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
          title="Buildings"
          description={
            canManage
              ? 'Manage the institution’s physical campuses/buildings.'
              : 'Physical campuses/buildings used by Locations.'
          }
          actions={
            canManage ? (
              <Button size="sm" onClick={openCreateModal}>
                <Icon name="add" /> Add Building
              </Button>
            ) : null
          }
        />

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Input
              aria-label="Filter by building name or code"
              placeholder="Filter by building name or code..."
              leadingIcon="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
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

        {statusError && (
          <p role="alert" className="mb-4 rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
            {statusError}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="px-6 pb-6">
          <SkeletonTable rows={4} columns={canManage ? 5 : 4} />
        </div>
      ) : error ? (
        <div className="px-6 pb-6">
          <ErrorState description="Unable to load buildings." onRetry={reload} />
        </div>
      ) : filteredBuildings.length === 0 ? (
        <div className="px-6 pb-6">
          <EmptyState
            icon="business"
            title="No buildings found"
            description={
              search || statusFilter
                ? 'No buildings match your filters.'
                : 'No buildings have been created yet.'
            }
          />
        </div>
      ) : (
        <Table columns={columns} rows={filteredBuildings} rowKey="_id" />
      )}

      <BuildingFormModal
        open={formState.open}
        building={formState.building}
        onClose={closeModal}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={confirmDeactivate}
        title="Deactivate building?"
        description={
          statusTarget
            ? `"${statusTarget.name}" will be marked inactive. You can reactivate it later.`
            : ''
        }
        confirmLabel={isTogglingStatus ? 'Deactivating…' : 'Deactivate'}
      />
    </Card>
  );
}

export default BuildingsSection;
