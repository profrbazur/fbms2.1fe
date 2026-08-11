import { useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Table from '../../../components/ui/Table.jsx';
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
import { useFeedbackSessions } from '../hooks/useFeedbackSessions.js';
import { useFeedbackReferenceData } from '../hooks/useFeedbackReferenceData.js';
import FeedbackDetailsDrawer from '../components/FeedbackDetailsDrawer.jsx';
import { formatDateTime, formatDuration, formatPersonnelName } from '../utils/formatters.js';
import { RESPONDENT_TYPE_LABELS } from '../constants/index.js';

/**
 * Conversion of rawhtml/feedback.html. The raw HTML modeled feedback as
 * a reviewable, editable queue (status tabs for New/Requires Action/
 * Flagged/Resolved, Flag/Mark-Resolved/Create-Internal-Issue row
 * actions, six stat cards summarizing that review workflow). This
 * phase's approved data model has no such review-status concept —
 * FeedbackSession is anonymous, immutable, survey-answer data with no
 * per-record status beyond "completed" (see docs/DATA_MODEL.md) — so
 * those controls are dropped rather than converted, matching this
 * phase's explicit "Read-only. No edit controls." requirement (the same
 * kind of scope correction ADR-021 made for Personnel's account-creation
 * fields). "View Details" now opens a drawer (QA viewer) instead of
 * linking to a separate, never-built details page.
 */
function FeedbackPage() {
  const { user } = useAuth();
  // V2.2: Senior Leadership is a second global (institution-wide),
  // read-only role — it gets the same read-only department/location
  // filters Super Admin already has here, never any mutation capability.
  const canBrowseAllDepartments = isGlobalRole(user?.role);

  const {
    surveys,
    surveyById,
    departments,
    locations,
    tabletById,
    locationById,
    departmentById,
    serviceTypeById,
  } = useFeedbackReferenceData();

  const [search, setSearch] = useState('');
  const [surveyFilter, setSurveyFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedFeedbackId, setSelectedFeedbackId] = useState(null);

  const filters = {
    search,
    surveyId: surveyFilter,
    ...(canBrowseAllDepartments ? { departmentId: departmentFilter, locationId: locationFilter } : {}),
    dateFrom: dateFrom ? new Date(dateFrom).toISOString() : '',
    dateTo: dateTo ? new Date(`${dateTo}T23:59:59.999`).toISOString() : '',
  };

  const { feedbackSessions, pagination, page, setPage, isLoading, error, reload } =
    useFeedbackSessions(filters);

  const hasActiveFilters = Boolean(
    search || surveyFilter || departmentFilter || locationFilter || dateFrom || dateTo,
  );

  const visibleLocations = departmentFilter
    ? locations.filter((location) => location.departmentId === departmentFilter)
    : locations;

  const columns = [
    {
      key: 'referenceCode',
      header: 'Feedback ID',
      render: (row) => <span className="font-mono font-bold text-primary">{row.referenceCode}</span>,
    },
    {
      key: 'survey',
      header: 'Survey',
      render: (row) => surveyById[row.surveyId]?.title ?? '—',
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
      key: 'department',
      header: 'Department',
      render: (row) => (
        <span className="w-fit rounded-md bg-secondary-container px-3 py-1 text-xs font-bold text-on-secondary-container">
          {departmentById[row.departmentId]?.name ?? '—'}
        </span>
      ),
    },
    {
      // V2.4 — historical attribution. "—" for any session collected
      // before V2.4, or via the unattributed v1 mobile flow, never an
      // error state (see backend/docs/v2/V2_4_STAFF_PIN_SERVICE_SESSION.md).
      key: 'servedBy',
      header: 'Served By',
      render: (row) => formatPersonnelName(row.personnelId) ?? <span className="text-on-surface-variant">—</span>,
    },
    {
      // V2.6 — "—" for any session collected before this phase, or via
      // v1 mobile (which has no Service Type concept at all), never an
      // error state (see backend/docs/v2/V2_6_SERVICE_TYPES.md).
      key: 'serviceType',
      header: 'Service Type',
      render: (row) =>
        serviceTypeById[row.serviceTypeId]?.name ?? <span className="text-on-surface-variant">—</span>,
    },
    {
      // V2.7 — "—" for any session with no respondent-type attribution
      // (every pre-V2.7 or v1-submitted session, and any V2 session
      // where the respondent skipped the optional field), never an
      // error state (see backend/docs/v2/V2_7_RESPONDENT_TYPE.md).
      key: 'respondentType',
      header: 'Respondent Type',
      render: (row) =>
        RESPONDENT_TYPE_LABELS[row.respondentType] ?? <span className="text-on-surface-variant">—</span>,
    },
    {
      key: 'submittedAt',
      header: 'Submitted',
      render: (row) => formatDateTime(row.submittedAt),
    },
    {
      key: 'durationSeconds',
      header: 'Duration',
      align: 'center',
      render: (row) => formatDuration(row.durationSeconds),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedFeedbackId(row._id)}
          aria-label={`View details for ${row.referenceCode}`}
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
        title="Feedback"
        description="Review anonymous survey feedback collected across all departments. Read-only — feedback records cannot be edited or deleted."
      />

      <Card className="overflow-hidden">
        <div className="p-6">
          <SectionHeader
            title="Feedback Sessions"
            description={
              canBrowseAllDepartments
                ? 'All completed feedback sessions across departments.'
                : 'Feedback sessions collected within your department.'
            }
          />

          <div className="mb-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <Input
                aria-label="Search by feedback ID"
                placeholder="Search feedback ID..."
                leadingIcon="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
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
            <div className="flex items-center gap-2">
              <label className="text-xs text-on-surface-variant" htmlFor="feedback-date-from">
                From
              </label>
              <Input
                id="feedback-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-on-surface-variant" htmlFor="feedback-date-to">
                To
              </label>
              <Input
                id="feedback-date-to"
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
            <ErrorState description="Unable to load feedback sessions." onRetry={reload} />
          </div>
        ) : feedbackSessions.length === 0 ? (
          <div className="px-6 pb-6">
            <EmptyState
              icon="forum"
              title="No feedback found"
              description={
                hasActiveFilters
                  ? 'No feedback sessions match your filters.'
                  : 'No feedback has been submitted yet.'
              }
            />
          </div>
        ) : (
          <>
            <Table columns={columns} rows={feedbackSessions} rowKey="_id" />
            {pagination.pages > 1 && (
              <Pagination page={page} totalPages={pagination.pages} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>

      <FeedbackDetailsDrawer
        feedbackId={selectedFeedbackId}
        onClose={() => setSelectedFeedbackId(null)}
        surveyById={surveyById}
        tabletById={tabletById}
        locationById={locationById}
        departmentById={departmentById}
        serviceTypeById={serviceTypeById}
      />
    </div>
  );
}

export default FeedbackPage;
