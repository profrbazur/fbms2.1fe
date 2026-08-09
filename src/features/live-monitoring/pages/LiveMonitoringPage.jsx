import { useMemo, useState } from 'react';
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
import { useAuth } from '../../../hooks/useAuth.js';
import { isGlobalRole } from '../../../utils/roles.js';
import { useLiveMonitoringSummary } from '../hooks/useLiveMonitoringSummary.js';
import { useMonitoredTablets } from '../hooks/useMonitoredTablets.js';
import { useLiveMonitoringReferenceData } from '../hooks/useLiveMonitoringReferenceData.js';
import SummaryCards from '../components/SummaryCards.jsx';
import TabletMonitorDrawer from '../components/TabletMonitorDrawer.jsx';
import { STATUS_FILTER_OPTIONS, STATUS_BADGE_CONFIG } from '../constants/index.js';
import { formatDateTime } from '../utils/formatters.js';

const SORT_OPTIONS = [
  { value: 'deviceName', label: 'Tablet Name' },
  { value: 'deviceCode', label: 'Tablet Code' },
  { value: 'lastSeen', label: 'Last Heartbeat' },
];

/**
 * P6.2 — no raw HTML source exists for this screen (see
 * docs/SCREEN_INVENTORY.md's P0.1 audit and
 * docs/NEXT_TASK.md's phase-numbering note); it is a from-scratch
 * feature implementation following the same Card/Table/Badge/Drawer/
 * Pagination/Filter design language as Feedback/Tablets, not a raw HTML
 * conversion. Strictly read-only — the Actions column offers only "View
 * Details"; no edit, deactivate, or regenerate-token controls appear
 * anywhere on this screen (those remain Tablets Management's
 * responsibility).
 */
function LiveMonitoringPage() {
  const { user } = useAuth();
  // V2.2: Senior Leadership is a second global (institution-wide),
  // read-only role — it gets the same read-only department/location
  // filters Super Admin already has here, never any mutation capability.
  const canBrowseAllDepartments = isGlobalRole(user?.role);

  const { departments, locations, surveys } = useLiveMonitoringReferenceData();
  const { summary, isLoading: isSummaryLoading } = useLiveMonitoringSummary();

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [surveyFilter, setSurveyFilter] = useState('');
  const [sortBy, setSortBy] = useState('deviceName');
  const [sortDir, setSortDir] = useState('asc');
  const [selectedTabletId, setSelectedTabletId] = useState(null);

  const filters = {
    search,
    status: statusFilter,
    surveyId: surveyFilter,
    ...(canBrowseAllDepartments ? { departmentId: departmentFilter, locationId: locationFilter } : {}),
    sortBy,
    sortDir,
  };

  const { tablets, pagination, page, setPage, isLoading, error, reload } = useMonitoredTablets(filters);

  const hasActiveFilters = Boolean(search || departmentFilter || locationFilter || statusFilter || surveyFilter);

  const visibleLocations = departmentFilter
    ? locations.filter((location) => location.departmentId === departmentFilter)
    : locations;

  const departmentById = useMemo(
    () => Object.fromEntries(departments.map((department) => [department._id, department])),
    [departments],
  );
  const locationById = useMemo(
    () => Object.fromEntries(locations.map((location) => [location._id, location])),
    [locations],
  );

  function toggleSortDir() {
    setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  }

  const columns = [
    {
      key: 'deviceCode',
      header: 'Tablet Code',
      render: (row) => <span className="font-mono text-xs font-bold text-primary">{row.deviceCode}</span>,
    },
    { key: 'deviceName', header: 'Tablet Name' },
    {
      key: 'department',
      header: 'Department',
      render: (row) => departmentById[row.departmentId]?.name ?? '—',
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => locationById[row.locationId]?.name ?? '—',
    },
    {
      key: 'assignedSurvey',
      header: 'Assigned Survey',
      render: (row) => row.assignedSurvey?.title ?? '—',
    },
    {
      key: 'status',
      header: 'Current Status',
      align: 'center',
      render: (row) => {
        const config = STATUS_BADGE_CONFIG[row.status];
        return <Badge variant={config.variant}>{config.label}</Badge>;
      },
    },
    {
      key: 'lastSeen',
      header: 'Last Heartbeat',
      align: 'center',
      render: (row) => <span className="text-sm text-on-surface-variant">{formatDateTime(row.lastSeen)}</span>,
    },
    {
      key: 'lastFeedbackAt',
      header: 'Last Feedback',
      align: 'center',
      render: (row) => (
        <span className="text-sm text-on-surface-variant">{formatDateTime(row.lastFeedbackAt)}</span>
      ),
    },
    {
      key: 'appVersion',
      header: 'Current Version',
      align: 'center',
      render: (row) => row.appVersion || '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedTabletId(row._id)}
          aria-label={`View details for ${row.deviceName}`}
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
        title="Live Monitoring"
        description="Real-time status of deployed feedback kiosks. Read-only — refreshes automatically."
      />

      <SummaryCards summary={summary} isLoading={isSummaryLoading} />

      <Card className="overflow-hidden">
        <div className="p-6">
          <SectionHeader
            title="Tablets"
            description={
              canBrowseAllDepartments
                ? 'Every deployed tablet across departments.'
                : 'Tablets deployed within your department.'
            }
          />

          <div className="mb-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <Input
                aria-label="Search tablets by name or code"
                placeholder="Search by name or code..."
                leadingIcon="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {canBrowseAllDepartments && (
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
            {canBrowseAllDepartments && (
              <Select
                aria-label="Filter by location"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-48"
              >
                <option value="">All Locations</option>
                {visibleLocations.map((location) => (
                  <option key={location._id} value={location._id}>
                    {location.name}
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
            <Select
              aria-label="Filter by survey"
              value={surveyFilter}
              onChange={(e) => setSurveyFilter(e.target.value)}
              className="w-56"
            >
              <option value="">All Surveys</option>
              {surveys.map((survey) => (
                <option key={survey._id} value={survey._id}>
                  {survey.title}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Sort by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-44"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  Sort: {option.label}
                </option>
              ))}
            </Select>
            <button
              type="button"
              onClick={toggleSortDir}
              aria-label={sortDir === 'asc' ? 'Sort descending' : 'Sort ascending'}
              title={sortDir === 'asc' ? 'Currently ascending' : 'Currently descending'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant hover:bg-surface-container"
            >
              <Icon name={sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward'} />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="px-6 pb-6">
            <SkeletonTable rows={4} columns={columns.length} />
          </div>
        ) : error ? (
          <div className="px-6 pb-6">
            <ErrorState description="Unable to load monitored tablets." onRetry={reload} />
          </div>
        ) : tablets.length === 0 ? (
          <div className="px-6 pb-6">
            <EmptyState
              icon="tablet_android"
              title="No tablets found"
              description={
                hasActiveFilters ? 'No tablets match your filters.' : 'No tablets have been registered yet.'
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

      <TabletMonitorDrawer
        tabletId={selectedTabletId}
        onClose={() => setSelectedTabletId(null)}
        locationById={locationById}
      />
    </div>
  );
}

export default LiveMonitoringPage;
