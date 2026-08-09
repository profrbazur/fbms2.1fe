import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LiveMonitoringPage from './LiveMonitoringPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/liveMonitoringApi.js', () => ({
  fetchLiveMonitoringSummary: vi.fn(),
  fetchMonitoredTablets: vi.fn(),
  fetchTabletMonitorDetail: vi.fn(),
}));
vi.mock('../api/departmentsApi.js', () => ({ fetchDepartments: vi.fn() }));
vi.mock('../api/locationsApi.js', () => ({ fetchLocations: vi.fn() }));
vi.mock('../api/surveysApi.js', () => ({ fetchSurveysList: vi.fn() }));

import { useAuth } from '../../../hooks/useAuth.js';
import {
  fetchLiveMonitoringSummary,
  fetchMonitoredTablets,
  fetchTabletMonitorDetail,
} from '../api/liveMonitoringApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';
import { fetchSurveysList } from '../api/surveysApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const LOCATIONS = [
  { _id: 'l1', name: 'Registrar Main Counter', code: 'REG-LOC-01', departmentId: 'd1' },
  { _id: 'l2', name: 'Library Circulation Desk', code: 'LIB-LOC-01', departmentId: 'd2' },
];

const SURVEYS = [
  { _id: 'sv1', title: 'General Service Feedback' },
  { _id: 'sv2', title: 'Registrar Office Feedback' },
];

const SUMMARY = {
  onlineCount: 1,
  offlineCount: 2,
  inactiveCount: 1,
  feedbackToday: 3,
  activeSurveysCount: 2,
  departmentsCount: 2,
  locationsCount: 2,
};

const TABLETS = [
  {
    _id: 't1',
    deviceCode: 'REG-TAB-01',
    deviceName: 'Registrar Main Counter Kiosk',
    departmentId: 'd1',
    locationId: 'l1',
    isActive: true,
    lastSeen: '2026-08-07T09:00:00.000Z',
    appVersion: '1.4.0',
    status: 'online',
    assignedSurvey: { _id: 'sv2', title: 'Registrar Office Feedback' },
    lastFeedbackAt: '2026-08-05T16:00:00.000Z',
    feedbackCount: 3,
  },
  {
    _id: 't2',
    deviceCode: 'LIB-TAB-01',
    deviceName: 'Library Circulation Desk Kiosk',
    departmentId: 'd2',
    locationId: 'l2',
    isActive: true,
    lastSeen: null,
    appVersion: '',
    status: 'offline',
    assignedSurvey: { _id: 'sv1', title: 'General Service Feedback' },
    lastFeedbackAt: null,
    feedbackCount: 0,
  },
];

const TABLET_DETAIL = {
  tablet: { ...TABLETS[0], activationConsumedAt: '2026-07-01T00:00:00.000Z' },
  department: { _id: 'd1', name: 'Registrar' },
};

function mockAsRole(role) {
  const isGlobal = role === 'super_admin' || role === 'senior_leadership';
  useAuth.mockReturnValue({ user: { role, departmentId: isGlobal ? null : 'd1' } });
}

function mockHappyResponses() {
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
  fetchSurveysList.mockResolvedValue({ data: { data: { surveys: SURVEYS } } });
  fetchLiveMonitoringSummary.mockResolvedValue({ data: { data: { summary: SUMMARY } } });
  fetchMonitoredTablets.mockResolvedValue({
    data: { data: { tablets: TABLETS, pagination: { page: 1, limit: 10, total: 2, pages: 1 } } },
  });
  fetchTabletMonitorDetail.mockResolvedValue({ data: { data: TABLET_DETAIL } });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('LiveMonitoringPage', () => {
  it('renders the summary cards with counts from the API', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<LiveMonitoringPage />);

    expect(await screen.findByText('Online Tablets')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Online Tablets').closest('div').parentElement).toHaveTextContent('1'));
    expect(screen.getByText('Feedback Submitted Today')).toBeInTheDocument();
  });

  it('renders the tablet table with device code, name, department, location, survey, status, and version', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<LiveMonitoringPage />);

    expect(await screen.findByText('REG-TAB-01')).toBeInTheDocument();
    expect(screen.getByText('Registrar Main Counter Kiosk')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar Main Counter' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar Office Feedback' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Online' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Offline' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '1.4.0' })).toBeInTheDocument();
  });

  it('renders a loading state before data resolves', () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchMonitoredTablets.mockReturnValue(new Promise(() => {}));

    const { container } = render(<LiveMonitoringPage />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders an error state when the request fails, with a retry action', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchMonitoredTablets.mockRejectedValue(new Error('Network error'));

    render(<LiveMonitoringPage />);

    expect(await screen.findByText(/unable to load monitored tablets/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('renders an empty state when no tablets are returned', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    fetchMonitoredTablets.mockResolvedValue({
      data: { data: { tablets: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<LiveMonitoringPage />);

    expect(await screen.findByText(/no tablets have been registered yet/i)).toBeInTheDocument();
  });

  it('shows the department and location filters only for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    expect(screen.getByLabelText(/filter by department/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by location/i)).toBeInTheDocument();
  });

  it('hides the department and location filters for a Department Head (department-scoped)', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    expect(screen.queryByLabelText(/filter by department/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by location/i)).not.toBeInTheDocument();
  });

  // V2.2 Final QA Correction: Senior Leadership is a second global,
  // read-only role — it gets the same read-only department/location
  // filters Super Admin already has here.
  it('shows the department and location filters for senior_leadership, same as Super Admin', async () => {
    mockAsRole('senior_leadership');
    mockHappyResponses();

    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    expect(screen.getByLabelText(/filter by department/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by location/i)).toBeInTheDocument();
  });

  it('selecting a department for senior_leadership requests that department\'s tablets', async () => {
    mockAsRole('senior_leadership');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    await user.selectOptions(screen.getByLabelText(/filter by department/i), 'd1');

    await waitFor(() =>
      expect(fetchMonitoredTablets).toHaveBeenLastCalledWith(expect.objectContaining({ departmentId: 'd1' })),
    );
  });

  it('senior_leadership has no edit, deactivate, or regenerate-token controls (read-only, filter availability grants no mutation)', async () => {
    mockAsRole('senior_leadership');
    mockHappyResponses();

    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /deactivate/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /regenerate/i })).not.toBeInTheDocument();
  });

  it('has no edit, deactivate, or regenerate-token controls anywhere (read-only)', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    expect(screen.queryByRole('button', { name: /^edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /deactivate/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /regenerate/i })).not.toBeInTheDocument();
  });

  it('sends a search request by tablet name or code', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    await user.type(screen.getByLabelText(/search tablets by name or code/i), 'REG-TAB-01');

    await waitFor(() =>
      expect(fetchMonitoredTablets).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'REG-TAB-01' }),
      ),
    );
  });

  it('filters by status', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'online');

    await waitFor(() =>
      expect(fetchMonitoredTablets).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'online' })),
    );
  });

  it('filters by survey', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    await user.selectOptions(screen.getByLabelText(/filter by survey/i), 'sv2');

    await waitFor(() =>
      expect(fetchMonitoredTablets).toHaveBeenLastCalledWith(expect.objectContaining({ surveyId: 'sv2' })),
    );
  });

  it('sends sort params and toggles sort direction', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    await user.selectOptions(screen.getByLabelText(/^sort by$/i), 'lastSeen');
    await waitFor(() =>
      expect(fetchMonitoredTablets).toHaveBeenLastCalledWith(expect.objectContaining({ sortBy: 'lastSeen' })),
    );

    await user.click(screen.getByLabelText(/sort descending/i));
    await waitFor(() =>
      expect(fetchMonitoredTablets).toHaveBeenLastCalledWith(expect.objectContaining({ sortDir: 'desc' })),
    );
  });

  it('opens the tablet monitor drawer and renders full detail without exposing secrets', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<LiveMonitoringPage />);
    await screen.findByText('REG-TAB-01');

    await user.click(screen.getByRole('button', { name: /view details for registrar main counter kiosk/i }));

    const dialog = await screen.findByRole('dialog');
    expect(fetchTabletMonitorDetail).toHaveBeenCalledWith('t1');
    expect(within(dialog).getByText('Assigned Survey')).toBeInTheDocument();
    expect(within(dialog).getByText('Total Feedback Count')).toBeInTheDocument();
    expect(within(dialog).getByText('Activation Date')).toBeInTheDocument();
    expect(within(dialog).queryByText(/activation token/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/device secret/i)).not.toBeInTheDocument();
  });
});
