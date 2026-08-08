import { useMemo, useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Table from '../../../components/ui/Table.jsx';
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
import { useSurveys } from '../hooks/useSurveys.js';
import { useActiveDepartments } from '../hooks/useActiveDepartments.js';
import { publishSurvey, unpublishSurvey, archiveSurvey } from '../api/surveysApi.js';
import { STATUS_FILTER_OPTIONS } from '../constants/index.js';
import SurveyDrawer from '../components/SurveyDrawer.jsx';
import SurveyStatusBadge from '../components/SurveyStatusBadge.jsx';

/**
 * Conversion of rawhtml/surveys.html. The raw HTML's single "Create
 * Survey" drawer embedded a full dynamic question list into one
 * create-time payload, which this API does not support (a question can
 * only be added to a survey that already exists). This page instead
 * opens SurveyDrawer for both creating and editing, with
 * Publish/Unpublish/Archive kept as row actions here rather than
 * drawer buttons — see SurveyDrawer.jsx's header comment. The raw
 * HTML's four summary stat cards are intentionally dropped: this
 * phase's endpoint list has no summary/aggregate endpoint, and the
 * "SURVEY PAGE" requirements list a per-row Question Counter, not
 * global stat cards.
 */
function SurveysPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'super_admin';

  const { departments } = useActiveDepartments();
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const filters = canManage
    ? { departmentId: departmentFilter, status: statusFilter, search }
    : { search };

  const { surveys, pagination, page, setPage, isLoading, error, reload } = useSurveys(filters);

  const departmentNameById = useMemo(
    () => Object.fromEntries(departments.map((department) => [department._id, department.name])),
    [departments],
  );

  const [drawerState, setDrawerState] = useState({ open: false, survey: null });
  const [publishTarget, setPublishTarget] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  function openCreateDrawer() {
    setDrawerState({ open: true, survey: null });
  }

  function openDrawerFor(survey) {
    setDrawerState({ open: true, survey });
  }

  function closeDrawer() {
    setDrawerState({ open: false, survey: null });
  }

  async function handleUnpublish(survey) {
    setActionError('');
    try {
      await unpublishSurvey(survey._id);
      reload();
    } catch (unpublishException) {
      setActionError(
        unpublishException.response?.data?.message || 'Unable to unpublish this survey.',
      );
    }
  }

  async function confirmPublish() {
    if (!publishTarget) return;
    setIsSubmittingAction(true);
    setActionError('');

    try {
      await publishSurvey(publishTarget._id);
      setPublishTarget(null);
      reload();
    } catch (publishException) {
      setActionError(publishException.response?.data?.message || 'Unable to publish this survey.');
    } finally {
      setIsSubmittingAction(false);
    }
  }

  async function confirmArchive() {
    if (!archiveTarget) return;
    setIsSubmittingAction(true);
    setActionError('');

    try {
      await archiveSurvey(archiveTarget._id);
      setArchiveTarget(null);
      reload();
    } catch (archiveException) {
      setActionError(archiveException.response?.data?.message || 'Unable to archive this survey.');
    } finally {
      setIsSubmittingAction(false);
    }
  }

  function assignmentLabel(survey) {
    if (survey.assignmentType === 'global') return 'All Offices';
    if (survey.assignmentType === 'department') return departmentNameById[survey.departmentId] || '—';
    return departmentNameById[survey.departmentId] ? `${departmentNameById[survey.departmentId]} (Location)` : 'Location';
  }

  const columns = [
    {
      key: 'title',
      header: 'Survey Title',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-on-surface">{row.title}</span>
          {row.description && <span className="text-xs text-on-surface-variant">{row.description}</span>}
        </div>
      ),
    },
    {
      key: 'assignment',
      header: 'Assigned Office',
      render: (row) => (
        <span className="w-fit rounded-full bg-surface-container px-3 py-1 text-xs text-on-surface-variant">
          {assignmentLabel(row)}
        </span>
      ),
    },
    { key: 'questionCount', header: 'Questions', align: 'center' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <SurveyStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => openDrawerFor(row)}
            aria-label={canManage ? `Edit ${row.title}` : `View ${row.title}`}
            className="rounded-md p-1.5 text-primary hover:bg-primary-container/10"
          >
            <Icon name={canManage ? 'edit' : 'visibility'} />
          </button>
          {canManage && row.status === 'draft' && (
            <button
              type="button"
              onClick={() => setPublishTarget(row)}
              aria-label={`Publish ${row.title}`}
              className="rounded-md p-1.5 text-on-tertiary-container hover:bg-on-tertiary-container/20"
            >
              <Icon name="publish" />
            </button>
          )}
          {canManage && row.status === 'published' && (
            <button
              type="button"
              onClick={() => handleUnpublish(row)}
              aria-label={`Unpublish ${row.title}`}
              className="rounded-md p-1.5 text-secondary hover:bg-surface-container-high"
            >
              <Icon name="unpublished" />
            </button>
          )}
          {canManage && row.status !== 'archived' && (
            <button
              type="button"
              onClick={() => setArchiveTarget(row)}
              aria-label={`Archive ${row.title}`}
              className="rounded-md p-1.5 text-error hover:bg-error-container/30"
            >
              <Icon name="archive" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageTitle title="Survey Management" description="Create and manage feedback surveys distributed to tablets." />

      <Card className="overflow-hidden">
        <div className="p-6">
          <SectionHeader
            title="Surveys"
            description={
              canManage
                ? 'Manage surveys across departments and locations.'
                : 'Surveys visible to your assigned department.'
            }
            actions={
              canManage ? (
                <Button size="sm" onClick={openCreateDrawer}>
                  <Icon name="add" /> Create Survey
                </Button>
              ) : null
            }
          />

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1">
              <Input
                aria-label="Search surveys by title"
                placeholder="Search by title..."
                leadingIcon="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {canManage && (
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
            <ErrorState description="Unable to load surveys." onRetry={reload} />
          </div>
        ) : surveys.length === 0 ? (
          <div className="px-6 pb-6">
            <EmptyState
              icon="quiz"
              title="No surveys found"
              description={
                search || departmentFilter || statusFilter
                  ? 'No surveys match your filters.'
                  : 'No surveys have been created yet.'
              }
            />
          </div>
        ) : (
          <>
            <Table columns={columns} rows={surveys} rowKey="_id" />
            {pagination.pages > 1 && (
              <Pagination page={page} totalPages={pagination.pages} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>

      <SurveyDrawer
        open={drawerState.open}
        survey={drawerState.survey}
        canManage={canManage}
        departments={departments}
        onClose={closeDrawer}
        onChanged={reload}
      />

      <ConfirmDialog
        open={Boolean(publishTarget)}
        onClose={() => setPublishTarget(null)}
        onConfirm={confirmPublish}
        title="Publish survey?"
        description={
          publishTarget
            ? `"${publishTarget.title}" will become published and locked for editing. Unpublish it later to make changes.`
            : ''
        }
        confirmLabel={isSubmittingAction ? 'Publishing…' : 'Publish'}
        danger={false}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={confirmArchive}
        title="Archive survey?"
        description={
          archiveTarget
            ? `"${archiveTarget.title}" will become permanently read-only. This cannot be undone.`
            : ''
        }
        confirmLabel={isSubmittingAction ? 'Archiving…' : 'Archive'}
      />
    </div>
  );
}

export default SurveysPage;
