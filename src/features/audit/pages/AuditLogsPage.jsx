import { useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Table from '../../../components/ui/Table.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import Pagination from '../../../components/ui/Pagination.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuditLogs } from '../hooks/useAuditLogs.js';
import { useDepartmentsReferenceData } from '../hooks/useDepartmentsReferenceData.js';
import AuditLogDetailsDrawer from '../components/AuditLogDetailsDrawer.jsx';
import { ACTION_LABELS, ENTITY_TYPE_LABELS, actionLabel, entityTypeLabel } from '../constants/index.js';
import { formatDateTime } from '../utils/formatters.js';

/**
 * Conversion of rawhtml/audit-logs.html. The raw HTML's summary stat
 * cards, vertical FilterPanel layout, and Export modal are not
 * converted: the stat counts (186/72/5/14/9) and every drawer field are
 * static markup with no backing computation (see
 * docs/SCREEN_INVENTORY.md #12 — "drawer content does not actually
 * change based on the clicked row's real data"), and this phase's scope
 * explicitly excludes invented metrics and export/report generation.
 * The horizontal FilterBar pattern already used by every other
 * filterable page (Feedback, Tablets, Surveys) replaces the raw HTML's
 * one-off vertical filter sidebar, per docs/SCREEN_INVENTORY.md's own
 * "pick one primary pattern" recommendation. This page is strictly
 * read-only — no Add/Edit/Delete/Clear control exists anywhere, since
 * audit records are immutable application history (see
 * docs/DECISIONS.md).
 */
function AuditLogsPage() {
  const { departments, departmentById } = useDepartmentsReferenceData();

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedAuditLogId, setSelectedAuditLogId] = useState(null);

  const filters = {
    search,
    action: actionFilter,
    entityType: entityTypeFilter,
    departmentId: departmentFilter,
    dateFrom: dateFrom ? new Date(dateFrom).toISOString() : '',
    dateTo: dateTo ? new Date(`${dateTo}T23:59:59.999`).toISOString() : '',
  };

  const { auditLogs, pagination, page, setPage, isLoading, error, reload } = useAuditLogs(filters);

  const hasActiveFilters = Boolean(
    search || actionFilter || entityTypeFilter || departmentFilter || dateFrom || dateTo,
  );

  const columns = [
    {
      key: 'createdAt',
      header: 'Date / Time',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'actor',
      header: 'User / Actor',
      render: (row) => (
        <div>
          <p className="font-medium text-on-surface">{row.actorDisplayName || 'System'}</p>
          {row.actorRole && (
            <p className="text-xs text-on-surface-variant">{row.actorRole.replace('_', ' ')}</p>
          )}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => actionLabel(row.action),
    },
    {
      key: 'entityType',
      header: 'Module',
      render: (row) => entityTypeLabel(row.entityType),
    },
    {
      key: 'entityLabel',
      header: 'Resource',
      render: (row) => row.entityLabel || '—',
    },
    {
      key: 'outcome',
      header: 'Outcome',
      align: 'center',
      render: (row) => (
        <Badge variant={row.outcome === 'success' ? 'success' : 'danger'}>{row.outcome}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedAuditLogId(row._id)}
          aria-label={`View details for ${actionLabel(row.action)} at ${formatDateTime(row.createdAt)}`}
          className="rounded-md p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-primary"
        >
          <Icon name="visibility" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageTitle
        title="Audit Logs"
        description="Read-only administrative history of meaningful system actions. Audit log entries cannot be edited or deleted."
      />

      <Card className="overflow-hidden">
        <div className="p-6">
          <SectionHeader
            title="System Activity"
            description="Login events, administrative changes, survey changes, tablet changes, and other security-relevant actions."
          />

          <div className="mb-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <Input
                aria-label="Search audit logs"
                placeholder="Search by user, email, or resource..."
                leadingIcon="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select
              aria-label="Filter by action"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-56"
            >
              <option value="">All Actions</option>
              {Object.entries(ACTION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by module"
              value={entityTypeFilter}
              onChange={(e) => setEntityTypeFilter(e.target.value)}
              className="w-44"
            >
              <option value="">All Modules</option>
              {Object.entries(ENTITY_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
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
            <div className="flex items-center gap-2">
              <label className="text-xs text-on-surface-variant" htmlFor="audit-date-from">
                From
              </label>
              <Input
                id="audit-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-on-surface-variant" htmlFor="audit-date-to">
                To
              </label>
              <Input
                id="audit-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-40"
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="px-6 pb-6">
            <SkeletonTable rows={6} columns={columns.length} />
          </div>
        ) : error ? (
          <div className="px-6 pb-6">
            <ErrorState description="Unable to load audit logs." onRetry={reload} />
          </div>
        ) : auditLogs.length === 0 ? (
          <div className="px-6 pb-6">
            <EmptyState
              icon="fact_check"
              title="No audit log entries found"
              description={
                hasActiveFilters
                  ? 'No audit log entries match your filters.'
                  : 'No administrative activity has been recorded yet.'
              }
            />
          </div>
        ) : (
          <>
            <Table columns={columns} rows={auditLogs} rowKey="_id" />
            {pagination.pages > 1 && (
              <Pagination page={page} totalPages={pagination.pages} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>

      <AuditLogDetailsDrawer
        auditLogId={selectedAuditLogId}
        onClose={() => setSelectedAuditLogId(null)}
        departmentById={departmentById}
      />
    </div>
  );
}

export default AuditLogsPage;
