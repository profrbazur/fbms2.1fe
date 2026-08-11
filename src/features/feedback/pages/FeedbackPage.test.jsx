import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FeedbackPage from './FeedbackPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/feedbackApi.js', () => ({
  fetchFeedbackList: vi.fn(),
  fetchFeedbackDetail: vi.fn(),
}));
vi.mock('../api/departmentsApi.js', () => ({ fetchDepartments: vi.fn() }));
vi.mock('../api/locationsApi.js', () => ({ fetchLocations: vi.fn() }));
vi.mock('../api/surveysApi.js', () => ({ fetchSurveysList: vi.fn() }));
vi.mock('../api/tabletsApi.js', () => ({ fetchTabletsList: vi.fn() }));
vi.mock('../api/serviceTypesApi.js', () => ({ fetchServiceTypesList: vi.fn() }));

import { useAuth } from '../../../hooks/useAuth.js';
import { fetchFeedbackList, fetchFeedbackDetail } from '../api/feedbackApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';
import { fetchSurveysList } from '../api/surveysApi.js';
import { fetchTabletsList } from '../api/tabletsApi.js';
import { fetchServiceTypesList } from '../api/serviceTypesApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const LOCATIONS = [{ _id: 'l1', name: 'Registrar Main Counter', code: 'REG-LOC-01', departmentId: 'd1' }];

const SURVEYS = [
  { _id: 'sv1', title: 'General Service Feedback' },
  { _id: 'sv2', title: 'Registrar Office Feedback' },
];

const TABLETS = [{ _id: 't1', deviceName: 'Registrar Main Counter Kiosk', deviceCode: 'REG-TAB-01' }];

const SERVICE_TYPES = [{ _id: 'st1', name: 'Enrollment / Registration', code: 'REG-SVC-01', departmentId: 'd1' }];

const SESSIONS = [
  {
    _id: 'f1',
    referenceCode: 'FB-2026-000001',
    surveyId: 'sv1',
    tabletId: 't1',
    locationId: 'l1',
    departmentId: 'd1',
    submittedAt: '2026-07-20T09:15:00.000Z',
    completedAt: '2026-07-20T09:16:40.000Z',
    durationSeconds: 100,
    status: 'completed',
    // V2.4 — historical attribution present.
    personnelId: { _id: 'p1', firstName: 'Andrea', lastName: 'Reyes', employeeNumber: 'REG-0002' },
    // V2.6 — service type attribution present.
    serviceTypeId: 'st1',
    // V2.7 — respondent type attribution present.
    respondentType: 'student',
  },
  {
    _id: 'f2',
    referenceCode: 'FB-2026-000002',
    surveyId: 'sv2',
    tabletId: 't1',
    locationId: 'l1',
    departmentId: 'd1',
    submittedAt: '2026-07-22T13:05:00.000Z',
    completedAt: '2026-07-22T13:06:30.000Z',
    durationSeconds: 90,
    status: 'completed',
    // V2.4 — no ServiceSession attribution (pre-V2.4/unattributed v1 flow).
    personnelId: null,
    // V2.6 — no service type attribution.
    serviceTypeId: null,
    // V2.7 — no respondent type attribution.
    respondentType: null,
  },
];

const DETAIL_ANSWERS = [
  {
    _id: 'a1',
    questionId: { _id: 'q1', questionText: 'How would you rate your overall experience today?', order: 1, options: [] },
    questionType: 'rating',
    answer: 5,
  },
  {
    _id: 'a2',
    questionId: { _id: 'q2', questionText: 'Would you recommend our services to others?', order: 2, options: [] },
    questionType: 'yes_no',
    answer: true,
  },
  {
    _id: 'a3',
    questionId: { _id: 'q3', questionText: 'Do you have any additional comments?', order: 3, options: [] },
    questionType: 'long_text',
    answer: 'Staff were very helpful.',
  },
];

function mockAsRole(role) {
  const isGlobal = role === 'super_admin' || role === 'senior_leadership';
  useAuth.mockReturnValue({ user: { role, departmentId: isGlobal ? null : 'd1' } });
}

function mockHappyResponses() {
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
  fetchSurveysList.mockResolvedValue({ data: { data: { surveys: SURVEYS } } });
  fetchTabletsList.mockResolvedValue({ data: { data: { tablets: TABLETS } } });
  fetchServiceTypesList.mockResolvedValue({ data: { data: { serviceTypes: SERVICE_TYPES } } });
  fetchFeedbackList.mockResolvedValue({
    data: { data: { feedbackSessions: SESSIONS, pagination: { page: 1, limit: 10, total: 2, pages: 1 } } },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('FeedbackPage', () => {
  it('renders the feedback table with survey, tablet, department, and duration columns', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<FeedbackPage />);

    expect(await screen.findByText('FB-2026-000001')).toBeInTheDocument();
    expect(screen.getByText('FB-2026-000002')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'General Service Feedback' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar Office Feedback' })).toBeInTheDocument();
    expect(screen.getAllByText('Registrar Main Counter Kiosk (REG-TAB-01)')).toHaveLength(2);
    expect(screen.getByText('1m 40s')).toBeInTheDocument();
  });

  it('renders a loading state before data resolves', () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchFeedbackList.mockReturnValue(new Promise(() => {}));

    const { container } = render(<FeedbackPage />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders an error state when the request fails, with a retry action', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchFeedbackList.mockRejectedValue(new Error('Network error'));

    render(<FeedbackPage />);

    expect(await screen.findByText(/unable to load feedback sessions/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('renders an empty state when no feedback sessions are returned', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchFeedbackList.mockResolvedValue({
      data: { data: { feedbackSessions: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<FeedbackPage />);

    expect(await screen.findByText(/no feedback has been submitted yet/i)).toBeInTheDocument();
  });

  it('shows the department and location filters only for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    expect(screen.getByLabelText(/filter by department/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by location/i)).toBeInTheDocument();
  });

  it('hides the department and location filters for a Department Head (department-scoped)', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    expect(screen.queryByLabelText(/filter by department/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by location/i)).not.toBeInTheDocument();
  });

  // V2.2 Final QA Correction: Senior Leadership is a second global,
  // read-only role — it gets the same read-only department/location
  // filters Super Admin already has here.
  it('shows the department and location filters for senior_leadership, same as Super Admin', async () => {
    mockAsRole('senior_leadership');
    mockHappyResponses();

    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    expect(screen.getByLabelText(/filter by department/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by location/i)).toBeInTheDocument();
  });

  it('selecting a department for senior_leadership requests that department\'s sessions', async () => {
    mockAsRole('senior_leadership');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    await user.selectOptions(screen.getByLabelText(/filter by department/i), 'd1');

    await waitFor(() =>
      expect(fetchFeedbackList).toHaveBeenLastCalledWith(expect.objectContaining({ departmentId: 'd1' })),
    );
  });

  it('senior_leadership has no edit or delete controls anywhere (read-only, filter availability grants no mutation)', async () => {
    mockAsRole('senior_leadership');
    mockHappyResponses();

    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
  });

  it('has no edit or delete controls anywhere (read-only)', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
  });

  it('sends a search request by reference code', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    await user.type(screen.getByLabelText(/search by feedback id/i), 'FB-2026-000001');

    await waitFor(() =>
      expect(fetchFeedbackList).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'FB-2026-000001' }),
      ),
    );
  });

  it('filters by survey', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    await user.selectOptions(screen.getByLabelText(/filter by survey/i), 'sv2');

    await waitFor(() =>
      expect(fetchFeedbackList).toHaveBeenLastCalledWith(expect.objectContaining({ surveyId: 'sv2' })),
    );
  });

  it('shows a Served By column with the attributed staff member, or "—" when unattributed (V2.4)', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    expect(screen.getByText('Andrea Reyes')).toBeInTheDocument();
    // Two "—" cells now exist for the unattributed row (Served By AND
    // Service Type, both null for FB-2026-000002) — assert at least one
    // rather than a single unambiguous match.
    expect(screen.getAllByRole('cell', { name: '—' }).length).toBeGreaterThan(0);
  });

  it('shows a Service Type column with the attributed service type, or "—" when unattributed (V2.6)', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    expect(screen.getByText('Enrollment / Registration')).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: '—' }).length).toBeGreaterThan(0);
  });

  it('shows a Respondent Type column with the attributed respondent type, or "—" when unattributed (V2.7)', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    expect(screen.getByText('Student')).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: '—' }).length).toBeGreaterThan(0);
  });

  it('the details drawer shows the attributed staff member, and "No staff attribution available" when unattributed', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchFeedbackDetail.mockResolvedValueOnce({
      data: { data: { feedbackSession: SESSIONS[0], answers: DETAIL_ANSWERS } },
    });

    const user = userEvent.setup();
    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');
    await user.click(screen.getByRole('button', { name: /view details for fb-2026-000001/i }));

    const dialog = await screen.findByRole('dialog');
    expect(await within(dialog).findByText('Andrea Reyes')).toBeInTheDocument();
    expect(within(dialog).getByText('Enrollment / Registration')).toBeInTheDocument();
    expect(within(dialog).getByText('Student')).toBeInTheDocument();

    fetchFeedbackDetail.mockResolvedValueOnce({
      data: { data: { feedbackSession: SESSIONS[1], answers: DETAIL_ANSWERS } },
    });
    await user.click(screen.getByRole('button', { name: /close/i }));
    await user.click(screen.getByRole('button', { name: /view details for fb-2026-000002/i }));

    const secondDialog = await screen.findByRole('dialog');
    expect(await within(secondDialog).findByText('No staff attribution available')).toBeInTheDocument();
    expect(within(secondDialog).getByText('No service type attribution available')).toBeInTheDocument();
    expect(within(secondDialog).getByText('No respondent type attribution available')).toBeInTheDocument();
  });

  it('opens the feedback details drawer and renders the question/answer viewer', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchFeedbackDetail.mockResolvedValue({
      data: { data: { feedbackSession: SESSIONS[0], answers: DETAIL_ANSWERS } },
    });

    const user = userEvent.setup();
    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');

    await user.click(screen.getByRole('button', { name: /view details for fb-2026-000001/i }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(fetchFeedbackDetail).toHaveBeenCalledWith('f1');
    expect(await screen.findByText('How would you rate your overall experience today?')).toBeInTheDocument();
    expect(screen.getByText('Would you recommend our services to others?')).toBeInTheDocument();
    expect(screen.getByText('Staff were very helpful.')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toBeInTheDocument();
  });

  it('the details drawer has no edit or delete controls', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchFeedbackDetail.mockResolvedValue({
      data: { data: { feedbackSession: SESSIONS[0], answers: DETAIL_ANSWERS } },
    });

    const user = userEvent.setup();
    render(<FeedbackPage />);
    await screen.findByText('FB-2026-000001');
    await user.click(screen.getByRole('button', { name: /view details for fb-2026-000001/i }));

    const dialog = await screen.findByRole('dialog');
    expect(screen.queryByRole('button', { name: /^save$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^delete$/i })).not.toBeInTheDocument();
    expect(within(dialog).getByText(/read-only/i)).toBeInTheDocument();
  });
});
