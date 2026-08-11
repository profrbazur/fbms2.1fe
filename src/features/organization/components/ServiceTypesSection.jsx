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
import { useServiceTypes } from '../hooks/useServiceTypes.js';
import { updateServiceType } from '../api/serviceTypesApi.js';
import { STATUS_FILTER_OPTIONS } from '../constants/index.js';
import ServiceTypeFormModal from './ServiceTypeFormModal.jsx';

/**
 * V2.6 — Service / Transaction Type management (docs/v2/
 * V2_6_SERVICE_TYPES_UI.md). Mirrors LocationsSection.jsx's structure
 * exactly (search/filter bar, Table, activate/deactivate row actions via
 * ConfirmDialog, create/edit modal) — no new visual pattern introduced,
 * per docs/v2/V2_UI_UX_CONSTRAINTS.md. Write access (`canManage`) is
 * Super Admin only, matching Location/Building's own restriction; planning
 * does not grant Department Head management rights over Service Types.
 */
function ServiceTypesSection({ canManage }) {
  const { departments } = useDepartments('true');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const filters = canManage
    ? { departmentId: departmentFilter, isActive: statusFilter, search }
    : { search };

  const { serviceTypes, pagination, page, setPage, isLoading, error, reload } = useServiceTypes(filters);

  const departmentNameById = useMemo(
    () => Object.fromEntries(departments.map((department) => [department._id, department.name])),
    [departments],
  );

  const [formState, setFormState] = useState({ open: false, serviceType: null });
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);

  function openCreateModal() {
    setFormState({ open: true, serviceType: null });
  }

  function openEditModal(serviceType) {
    setFormState({ open: true, serviceType });
  }

  function closeModal() {
    setFormState({ open: false, serviceType: null });
  }

  function handleSaved() {
    closeModal();
    reload();
  }

  async function handleActivate(serviceType) {
    setStatusError('');
    try {
      await updateServiceType(serviceType._id, { isActive: true });
      reload();
    } catch {
      setStatusError('Unable to activate this service type. Please try again.');
    }
  }

  async function confirmDeactivate() {
    if (!statusTarget) return;
    setIsTogglingStatus(true);
    setStatusError('');

    try {
      await updateServiceType(statusTarget._id, { isActive: false });
      setStatusTarget(null);
      reload();
    } catch (deactivateException) {
      setStatusError(
        deactivateException.response?.data?.message || 'Unable to deactivate this service type.',
      );
    } finally {
      setIsTogglingStatus(false);
    }
  }

  const columns = [
    { key: 'code', header: 'Code', render: (row) => <span className="font-bold text-primary">{row.code}</span> },
    { key: 'name', header: 'Service Type' },
    {
      key: 'department',
      header: 'Department',
      render: (row) => departmentNameById[row.departmentId] || '—',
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
          title="Service Types"
          description={
            canManage
              ? 'Configurable service/transaction categories, owned by each department.'
              : 'Active service types for your assigned department.'
          }
          actions={
            canManage ? (
              <Button size="sm" onClick={openCreateModal}>
                <Icon name="add" /> Add Service Type
              </Button>
            ) : null
          }
        />

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Input
              aria-label="Search service types by name or code"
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
          <ErrorState description="Unable to load service types." onRetry={reload} />
        </div>
      ) : serviceTypes.length === 0 ? (
        <div className="px-6 pb-6">
          <EmptyState
            icon="category"
            title="No service types found"
            description={
              search || departmentFilter || statusFilter
                ? 'No service types match your filters.'
                : 'No service types have been created yet.'
            }
          />
        </div>
      ) : (
        <>
          <Table columns={columns} rows={serviceTypes} rowKey="_id" />
          {pagination.pages > 1 && (
            <Pagination page={page} totalPages={pagination.pages} onPageChange={setPage} />
          )}
        </>
      )}

      <ServiceTypeFormModal
        open={formState.open}
        serviceType={formState.serviceType}
        departments={departments}
        onClose={closeModal}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={confirmDeactivate}
        title="Deactivate service type?"
        description={
          statusTarget ? `"${statusTarget.name}" will be marked inactive.` : ''
        }
        confirmLabel={isTogglingStatus ? 'Deactivating…' : 'Deactivate'}
      />
    </Card>
  );
}

export default ServiceTypesSection;
