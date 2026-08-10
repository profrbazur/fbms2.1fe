import { useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Table from '../../../components/ui/Table.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Select from '../../../components/ui/Select.jsx';
import Pagination from '../../../components/ui/Pagination.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import SkeletonTable from '../../../components/common/SkeletonTable.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import { isGlobalRole } from '../../../utils/roles.js';
import { useServiceSessions } from '../hooks/useServiceSessions.js';
import { useServiceSessionReferenceData } from '../hooks/useServiceSessionReferenceData.js';
import { STATUS_FILTER_OPTIONS } from '../constants/index.js';
import { formatDateTime, formatPersonnelName } from '../utils/formatters.js';

/**
 * V2.4 — read-only view of Staff PIN service sessions (who served at a
 * Tablet/Location, and when). No mutation controls anywhere on this
 * page: starting/ending a session belongs exclusively to the
 * device-authenticated kiosk flow (/api/v2/mobile/staff/*), never this
 * admin page — see backend/docs/v2/V2_4_STAFF_PIN_SERVICE_SESSION.md's
 * Authorization section. Follows the same page shape as
 * Personnel/Tablets/Feedback (Card > SectionHeader > filters > Table).
 */
function ServiceSessionsPage() {
  const { user } = useAuth();
  const canBrowseAllDepartments = isGlobalRole(user?.role);

  const { departments, tabletById, locationById, departmentById } = useServiceSessionReferenceData();

  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filters = {
    ...(canBrowseAllDepartments ? { departmentId: departmentFilter } : {}),
    status: statusFilter,
  };

  const { serviceSessions, pagination, page, setPage, isLoading, error, reload } =
    useServiceSessions(filters);

  const hasActiveFilters = Boolean(departmentFilter || statusFilter);

  const columns = [
    {
      key: 'personnel',
      header: 'Staff Member',
      render: (row) => (
        <div>
          <p className="font-semibold text-on-surface">{formatPersonnelName(row.personnelId)}</p>
          <p className="text-xs text-on-surface-variant">{row.personnelId?.employeeNumber ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => (
        <span className="w-fit rounded-md bg-secondary-container px-3 py-1 text-xs font-bold text-on-secondary-container">
          {departmentById[row.departmentId]?.name ?? '—'}
        </span>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => locationById[row.locationId]?.name ?? '—',
    },
    {
      key: 'tablet',
      header: 'Tablet',
      render: (row) => {
        const tablet = tabletById[row.tabletId];
        return tablet ? `${tablet.deviceName} (${tablet.deviceCode})` : '—';
      },
    },
    {
      key: 'startedAt',
      header: 'Started',
      render: (row) => formatDateTime(row.startedAt),
    },
    {
      key: 'endedAt',
      header: 'Ended',
      render: (row) => formatDateTime(row.endedAt),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : 'neutral'}>
          {row.status === 'active' ? 'Active' : 'Ended'}
        </Badge>
      ),
    },
  ];

  return (
    <div>
      <PageTitle
        title="Service Sessions"
        description="Staff PIN sessions — who was serving at a kiosk tablet, and when. Read-only; sessions are started and ended from the kiosk itself."
      />

      <Card className="overflow-hidden">
        <div className="p-6">
          <SectionHeader
            title="Sessions"
            description={
              canBrowseAllDepartments
                ? 'All service sessions across departments.'
                : 'Service sessions within your department.'
            }
          />

          <div className="mb-4 flex flex-wrap items-center gap-3">
            {canBrowseAllDepartments && (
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
            )}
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
        </div>

        {isLoading ? (
          <div className="px-6 pb-6">
            <SkeletonTable rows={5} columns={columns.length} />
          </div>
        ) : error ? (
          <div className="px-6 pb-6">
            <ErrorState description="Unable to load service sessions." onRetry={reload} />
          </div>
        ) : serviceSessions.length === 0 ? (
          <div className="px-6 pb-6">
            <EmptyState
              icon="badge"
              title="No service sessions found"
              description={
                hasActiveFilters
                  ? 'No service sessions match your filters.'
                  : 'No staff member has started a service session yet.'
              }
            />
          </div>
        ) : (
          <>
            <Table columns={columns} rows={serviceSessions} rowKey="_id" />
            {pagination.pages > 1 && (
              <Pagination page={page} totalPages={pagination.pages} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>
    </div>
  );
}

export default ServiceSessionsPage;
