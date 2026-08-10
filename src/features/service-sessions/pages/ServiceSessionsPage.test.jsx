import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import ServiceSessionsPage from './ServiceSessionsPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/serviceSessionsApi.js', () => ({
  fetchServiceSessionsList: vi.fn(),
  fetchServiceSession: vi.fn(),
}));
vi.mock('../api/departmentsApi.js', () => ({
  fetchDepartments: vi.fn(),
}));
vi.mock('../api/locationsApi.js', () => ({
  fetchLocations: vi.fn(),
}));
vi.mock('../api/tabletsApi.js', () => ({
  fetchTabletsList: vi.fn(),
}));

import { useAuth } from '../../../hooks/useAuth.js';
import { fetchServiceSessionsList } from '../api/serviceSessionsApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';
import { fetchTabletsList } from '../api/tabletsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const LOCATIONS = [
  { _id: 'l1', name: 'Registrar Main Counter', code: 'REG-LOC-01', departmentId: 'd1', isActive: true },
];

const TABLETS = [
  { _id: 't1', deviceName: 'Registrar Front Kiosk', deviceCode: 'REG-TAB-01', departmentId: 'd1', locationId: 'l1' },
];

const SESSIONS = [
  {
    _id: 's1',
    personnelId: { _id: 'p1', firstName: 'Andrea', lastName: 'Reyes', employeeNumber: 'REG-0002' },
    departmentId: 'd1',
    buildingId: 'b1',
    locationId: 'l1',
    tabletId: 't1',
    startedAt: '2026-07-20T09:00:00.000Z',
    endedAt: '2026-07-20T09:20:00.000Z',
    status: 'ended',
  },
  {
    _id: 's2',
    personnelId: { _id: 'p2', firstName: 'Nathaniel', lastName: 'Cruz', employeeNumber: 'LIB-0004' },
    departmentId: 'd2',
    buildingId: 'b2',
    locationId: 'l1',
    tabletId: 't1',
    startedAt: '2026-08-08T09:00:00.000Z',
    endedAt: null,
    status: 'active',
  },
];

function mockAsRole(role) {
  useAuth.mockReturnValue({ user: { role, departmentId: role === 'super_admin' ? null : 'd1' } });
}

function mockHappyResponses() {
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
  fetchTabletsList.mockResolvedValue({ data: { data: { tablets: TABLETS } } });
  fetchServiceSessionsList.mockResolvedValue({
    data: { data: { serviceSessions: SESSIONS, pagination: { page: 1, limit: 10, total: 2, pages: 1 } } },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ServiceSessionsPage', () => {
  it('renders service session data with resolved personnel/department/tablet names', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<ServiceSessionsPage />);

    expect(await screen.findByText('Andrea Reyes')).toBeInTheDocument();
    expect(screen.getByText('REG-0002')).toBeInTheDocument();
    expect(screen.getAllByText('Registrar Front Kiosk (REG-TAB-01)').length).toBeGreaterThan(0);
    expect(screen.getByText('Nathaniel Cruz')).toBeInTheDocument();
  });

  it('renders a loading state before data resolves', () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
    fetchTabletsList.mockResolvedValue({ data: { data: { tablets: TABLETS } } });
    fetchServiceSessionsList.mockReturnValue(new Promise(() => {}));

    const { container } = render(<ServiceSessionsPage />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders an error state when the request fails', async () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
    fetchTabletsList.mockResolvedValue({ data: { data: { tablets: TABLETS } } });
    fetchServiceSessionsList.mockRejectedValue(new Error('Network error'));

    render(<ServiceSessionsPage />);

    expect(await screen.findByText(/unable to load service sessions/i)).toBeInTheDocument();
  });

  it('renders an empty state when no service sessions are returned', async () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
    fetchTabletsList.mockResolvedValue({ data: { data: { tablets: TABLETS } } });
    fetchServiceSessionsList.mockResolvedValue({
      data: { data: { serviceSessions: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<ServiceSessionsPage />);

    expect(await screen.findByText(/no staff member has started a service session yet/i)).toBeInTheDocument();
  });

  it('shows a status badge distinguishing active from ended sessions', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<ServiceSessionsPage />);
    await screen.findByText('Andrea Reyes');

    expect(screen.getByRole('cell', { name: 'Active' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Ended' })).toBeInTheDocument();
  });

  it('shows the department filter only for Super Admin/Senior Leadership', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<ServiceSessionsPage />);
    await screen.findByText('Andrea Reyes');

    expect(screen.getByLabelText(/filter by department/i)).toBeInTheDocument();
  });

  it('hides the department filter for a Department Head (backend already scopes their view)', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    render(<ServiceSessionsPage />);
    await screen.findByText('Andrea Reyes');

    expect(screen.queryByLabelText(/filter by department/i)).not.toBeInTheDocument();
  });

  it('never renders mutation controls — this page is read-only', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<ServiceSessionsPage />);
    await screen.findByText('Andrea Reyes');

    expect(screen.queryByRole('button', { name: /start/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /end session/i })).not.toBeInTheDocument();
  });
});
