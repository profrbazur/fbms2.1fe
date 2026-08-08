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
import { useDepartments } from '../hooks/useDepartments.js';
import { updateDepartment } from '../api/departmentsApi.js';
import { STATUS_FILTER_OPTIONS } from '../constants/index.js';
import DepartmentFormModal from './DepartmentFormModal.jsx';

function DepartmentsSection({ canManage }) {
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const { departments, isLoading, error, reload } = useDepartments(statusFilter);

  const [formState, setFormState] = useState({ open: false, department: null });
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);

  const filteredDepartments = useMemo(() => {
    if (!search.trim()) return departments;
    const query = search.trim().toLowerCase();
    return departments.filter(
      (department) =>
        department.name.toLowerCase().includes(query) ||
        department.code.toLowerCase().includes(query),
    );
  }, [departments, search]);

  function openCreateModal() {
    setFormState({ open: true, department: null });
  }

  function openEditModal(department) {
    setFormState({ open: true, department });
  }

  function closeModal() {
    setFormState({ open: false, department: null });
  }

  function handleSaved() {
    closeModal();
    reload();
  }

  function requestDeactivate(department) {
    setStatusError('');
    setStatusTarget(department);
  }

  async function handleActivate(department) {
    setStatusError('');
    try {
      await updateDepartment(department._id, { isActive: true });
      reload();
    } catch {
      setStatusError('Unable to activate this department. Please try again.');
    }
  }

  async function confirmDeactivate() {
    if (!statusTarget) return;
    setIsTogglingStatus(true);
    setStatusError('');

    try {
      await updateDepartment(statusTarget._id, { isActive: false });
      setStatusTarget(null);
      reload();
    } catch (deactivateException) {
      setStatusError(
        deactivateException.response?.data?.message ||
          'Unable to deactivate this department.',
      );
    } finally {
      setIsTogglingStatus(false);
    }
  }

  const columns = [
    { key: 'code', header: 'Office Code', render: (row) => <span className="font-bold text-primary">{row.code}</span> },
    { key: 'name', header: 'Office / Department Name' },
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
          title="Departments"
          description={
            canManage
              ? 'Manage the institution’s departments and their status.'
              : 'Your assigned department.'
          }
          actions={
            canManage ? (
              <Button size="sm" onClick={openCreateModal}>
                <Icon name="add" /> Add Department
              </Button>
            ) : null
          }
        />

        {canManage && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1">
              <Input
                aria-label="Filter by office name or code"
                placeholder="Filter by office name or code..."
                leadingIcon="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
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
          </div>
        )}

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
          <ErrorState description="Unable to load departments." onRetry={reload} />
        </div>
      ) : filteredDepartments.length === 0 ? (
        <div className="px-6 pb-6">
          <EmptyState
            icon="apartment"
            title="No departments found"
            description={
              search || statusFilter
                ? 'No departments match your filters.'
                : 'No departments have been created yet.'
            }
          />
        </div>
      ) : (
        <Table columns={columns} rows={filteredDepartments} rowKey="_id" />
      )}

      <DepartmentFormModal
        open={formState.open}
        department={formState.department}
        onClose={closeModal}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={confirmDeactivate}
        title="Deactivate department?"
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

export default DepartmentsSection;
