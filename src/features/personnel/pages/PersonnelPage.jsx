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
import { usePersonnel } from '../hooks/usePersonnel.js';
import { useActiveDepartments } from '../hooks/useActiveDepartments.js';
import { updatePersonnel } from '../api/personnelApi.js';
import { STATUS_FILTER_OPTIONS } from '../constants/index.js';
import PersonnelFormModal from '../components/PersonnelFormModal.jsx';
import RegeneratePinDialog from '../components/RegeneratePinDialog.jsx';

/**
 * Conversion of rawhtml/personnel.html, corrected per this phase's
 * permanent scope decision (ADR-021): the raw HTML's "Add Personnel"
 * modal created a login account (password + confirm password) in the
 * same form as an organizational record — dropped entirely here.
 * Personnel and User are separate entities; this page only ever
 * reads/writes Personnel records and optionally links an *existing*
 * User by id.
 */
function PersonnelPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'super_admin';

  const { departments } = useActiveDepartments();
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const filters = canManage
    ? { departmentId: departmentFilter, isActive: statusFilter, search }
    : { search };

  const { personnel, pagination, page, setPage, isLoading, error, reload } = usePersonnel(filters);

  const departmentNameById = useMemo(
    () => Object.fromEntries(departments.map((department) => [department._id, department.name])),
    [departments],
  );

  const [formState, setFormState] = useState({ open: false, personnel: null });
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [unlinkTarget, setUnlinkTarget] = useState(null);
  const [regeneratePinTarget, setRegeneratePinTarget] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  function openCreateModal() {
    setFormState({ open: true, personnel: null });
  }

  function openEditModal(personnelRecord) {
    setFormState({ open: true, personnel: personnelRecord });
  }

  function closeModal() {
    setFormState({ open: false, personnel: null });
  }

  function handleSaved() {
    closeModal();
    reload();
  }

  function handlePinRegenerated() {
    reload();
  }

  async function handleActivate(personnelRecord) {
    setActionError('');
    try {
      await updatePersonnel(personnelRecord._id, { isActive: true });
      reload();
    } catch {
      setActionError('Unable to activate this personnel record. Please try again.');
    }
  }

  async function confirmDeactivate() {
    if (!deactivateTarget) return;
    setIsSubmittingAction(true);
    setActionError('');

    try {
      await updatePersonnel(deactivateTarget._id, { isActive: false });
      setDeactivateTarget(null);
      reload();
    } catch (deactivateException) {
      setActionError(
        deactivateException.response?.data?.message ||
          'Unable to deactivate this personnel record.',
      );
    } finally {
      setIsSubmittingAction(false);
    }
  }

  async function confirmUnlink() {
    if (!unlinkTarget) return;
    setIsSubmittingAction(true);
    setActionError('');

    try {
      await updatePersonnel(unlinkTarget._id, { userId: null });
      setUnlinkTarget(null);
      reload();
    } catch (unlinkException) {
      setActionError(unlinkException.response?.data?.message || 'Unable to unlink this account.');
    } finally {
      setIsSubmittingAction(false);
    }
  }

  const columns = [
    {
      key: 'employeeNumber',
      header: 'Employee #',
      render: (row) => <span className="font-bold text-primary">{row.employeeNumber}</span>,
    },
    { key: 'fullName', header: 'Full Name' },
    { key: 'email', header: 'Email' },
    { key: 'contactNumber', header: 'Contact Number', render: (row) => row.contactNumber || '—' },
    { key: 'position', header: 'Position' },
    {
      key: 'department',
      header: 'Department',
      render: (row) => departmentNameById[row.departmentId] || '—',
    },
    {
      key: 'linked',
      header: 'Linked Account',
      render: (row) =>
        row.userId ? (
          <Badge variant="info">Linked</Badge>
        ) : (
          <Badge variant="neutral">Not Linked</Badge>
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
      // V2.4 — surfaces whether a Staff PIN is provisioned without ever
      // exposing the PIN or its hash (the API never returns either).
      key: 'staffPin',
      header: 'Staff PIN',
      render: (row) =>
        row.pinSetAt ? (
          <Badge variant="info">PIN Set</Badge>
        ) : (
          <Badge variant="neutral">No PIN</Badge>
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
            aria-label={`Edit ${row.fullName}`}
            className="rounded-md p-1.5 text-primary hover:bg-primary-container/10"
          >
            <Icon name="edit" />
          </button>
          {row.userId && (
            <button
              type="button"
              onClick={() => setUnlinkTarget(row)}
              aria-label={`Unlink account for ${row.fullName}`}
              className="rounded-md p-1.5 text-secondary hover:bg-surface-container-high"
            >
              <Icon name="link_off" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setRegeneratePinTarget(row)}
            aria-label={`Regenerate Staff PIN for ${row.fullName}`}
            className="rounded-md p-1.5 text-secondary hover:bg-surface-container-high"
          >
            <Icon name="password" />
          </button>
          {row.isActive ? (
            <button
              type="button"
              onClick={() => setDeactivateTarget(row)}
              aria-label={`Deactivate ${row.fullName}`}
              className="rounded-md p-1.5 text-error hover:bg-error-container/30"
            >
              <Icon name="block" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleActivate(row)}
              aria-label={`Activate ${row.fullName}`}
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
        title="Personnel Management"
        description="Institutional personnel records and department assignments."
      />

      <Card className="overflow-hidden">
        <div className="p-6">
          <SectionHeader
            title="Personnel"
            description={
              canManage
                ? 'Manage personnel records across departments.'
                : 'Personnel in your assigned department.'
            }
            actions={
              canManage ? (
                <Button size="sm" onClick={openCreateModal}>
                  <Icon name="person_add" /> Add Personnel
                </Button>
              ) : null
            }
          />

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1">
              <Input
                aria-label="Search personnel by name, email, or employee number"
                placeholder="Search by name or email..."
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
            <ErrorState description="Unable to load personnel." onRetry={reload} />
          </div>
        ) : personnel.length === 0 ? (
          <div className="px-6 pb-6">
            <EmptyState
              icon="groups"
              title="No personnel found"
              description={
                search || departmentFilter || statusFilter
                  ? 'No personnel match your filters.'
                  : 'No personnel records have been created yet.'
              }
            />
          </div>
        ) : (
          <>
            <Table columns={columns} rows={personnel} rowKey="_id" />
            {pagination.pages > 1 && (
              <Pagination page={page} totalPages={pagination.pages} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>

      <PersonnelFormModal
        open={formState.open}
        personnel={formState.personnel}
        departments={departments}
        onClose={closeModal}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={confirmDeactivate}
        title="Deactivate personnel?"
        description={
          deactivateTarget ? `"${deactivateTarget.fullName}" will be marked inactive.` : ''
        }
        confirmLabel={isSubmittingAction ? 'Deactivating…' : 'Deactivate'}
      />

      <RegeneratePinDialog
        open={Boolean(regeneratePinTarget)}
        personnel={regeneratePinTarget}
        onClose={() => setRegeneratePinTarget(null)}
        onRegenerated={handlePinRegenerated}
      />

      <ConfirmDialog
        open={Boolean(unlinkTarget)}
        onClose={() => setUnlinkTarget(null)}
        onConfirm={confirmUnlink}
        title="Unlink account?"
        description={
          unlinkTarget
            ? `This removes the login-account link for "${unlinkTarget.fullName}". Their personnel record and the login account itself are not affected.`
            : ''
        }
        confirmLabel={isSubmittingAction ? 'Unlinking…' : 'Unlink'}
        danger={false}
      />
    </div>
  );
}

export default PersonnelPage;
