import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TabletsPage from './TabletsPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/tabletsApi.js', () => ({
  fetchTabletsList: vi.fn(),
  fetchTablet: vi.fn(),
  createTablet: vi.fn(),
  updateTablet: vi.fn(),
  regenerateActivationToken: vi.fn(),
}));
vi.mock('../api/departmentsApi.js', () => ({
  fetchDepartments: vi.fn(),
}));
vi.mock('../api/locationsApi.js', () => ({
  fetchLocations: vi.fn(),
}));

import { useAuth } from '../../../hooks/useAuth.js';
import { fetchTabletsList, updateTablet } from '../api/tabletsApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const LOCATIONS = [
  { _id: 'l1', name: 'Registrar Main Counter', code: 'REG-LOC-01', departmentId: 'd1', isActive: true },
  { _id: 'l2', name: 'Library Circulation Desk', code: 'LIB-LOC-01', departmentId: 'd2', isActive: true },
];

const TABLETS = [
  {
    _id: 't1',
    deviceName: 'Registrar Front Kiosk',
    deviceCode: 'REG-TAB-01',
    departmentId: 'd1',
    locationId: 'l1',
    serialNumber: 'SN-001',
    activationToken: 'TAB-ABCD1234',
    isActive: true,
    lastSeen: null,
    appVersion: '',
    androidVersion: '',
    notes: '',
  },
  {
    _id: 't2',
    deviceName: 'Library Help Desk',
    deviceCode: 'LIB-TAB-01',
    departmentId: 'd2',
    locationId: 'l2',
    serialNumber: '',
    activationToken: 'TAB-EFGH5678',
    isActive: false,
    lastSeen: '2026-08-01T10:00:00.000Z',
    appVersion: '',
    androidVersion: '',
    notes: '',
  },
];

function mockAsRole(role) {
  useAuth.mockReturnValue({ user: { role, departmentId: role === 'super_admin' ? null : 'd1' } });
}

function mockHappyResponses() {
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
  fetchTabletsList.mockResolvedValue({
    data: { data: { tablets: TABLETS, pagination: { page: 1, limit: 10, total: 2, pages: 1 } } },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('TabletsPage', () => {
  it('renders tablet data with resolved department/location names', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<TabletsPage />);

    expect(await screen.findByText('Registrar Front Kiosk')).toBeInTheDocument();
    expect(screen.getByText('REG-TAB-01')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar Main Counter' })).toBeInTheDocument();
    expect(screen.getByText('Library Help Desk')).toBeInTheDocument();
  });

  it('renders a loading state before data resolves', () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
    fetchTabletsList.mockReturnValue(new Promise(() => {}));

    const { container } = render(<TabletsPage />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders an error state when the request fails', async () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
    fetchTabletsList.mockRejectedValue(new Error('Network error'));

    render(<TabletsPage />);

    expect(await screen.findByText(/unable to load tablets/i)).toBeInTheDocument();
  });

  it('renders an empty state when no tablets are returned', async () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchLocations.mockResolvedValue({ data: { data: { locations: LOCATIONS } } });
    fetchTabletsList.mockResolvedValue({
      data: { data: { tablets: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<TabletsPage />);

    expect(await screen.findByText(/no tablets have been registered yet/i)).toBeInTheDocument();
  });

  it('shows a status badge and last-seen display per row', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<TabletsPage />);
    await screen.findByText('Registrar Front Kiosk');

    expect(screen.getByRole('cell', { name: 'Active' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Inactive' })).toBeInTheDocument();
    expect(screen.getByText('Never')).toBeInTheDocument();
  });

  it('exposes an accessible search input', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<TabletsPage />);
    await screen.findByText('Registrar Front Kiosk');

    expect(
      screen.getByLabelText(/search tablets by name, code, or serial number/i),
    ).toBeInTheDocument();
  });

  it('shows Register Tablet and administrative row actions for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<TabletsPage />);
    await screen.findByText('Registrar Front Kiosk');

    expect(screen.getByRole('button', { name: /register tablet/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit registrar front kiosk/i })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /regenerate activation token for registrar front kiosk/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /deactivate registrar front kiosk/i })).toBeInTheDocument();
  });

  it('shows the department and status filters only for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<TabletsPage />);
    await screen.findByText('Registrar Front Kiosk');

    expect(screen.getByLabelText(/filter by department/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by location/i)).toBeInTheDocument();
  });

  it('hides Register Tablet, department/status filters, and administrative row actions for a Department Head', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    render(<TabletsPage />);
    await screen.findByText('Registrar Front Kiosk');

    expect(screen.queryByRole('button', { name: /register tablet/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by department/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by status/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit registrar front kiosk/i })).not.toBeInTheDocument();
  });

  it('hides administrative controls for a Personnel user', async () => {
    mockAsRole('personnel');
    mockHappyResponses();

    render(<TabletsPage />);
    await screen.findByText('Registrar Front Kiosk');

    expect(screen.queryByRole('button', { name: /register tablet/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /deactivate registrar front kiosk/i })).not.toBeInTheDocument();
  });

  it('requires confirmation before deactivating a tablet', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<TabletsPage />);
    await screen.findByText('Registrar Front Kiosk');

    await user.click(screen.getByRole('button', { name: /deactivate registrar front kiosk/i }));

    expect(await screen.findByText(/deactivate tablet\?/i)).toBeInTheDocument();
    expect(updateTablet).not.toHaveBeenCalled();

    updateTablet.mockResolvedValueOnce({ data: { data: { tablet: { ...TABLETS[0], isActive: false } } } });
    await user.click(screen.getByRole('button', { name: /^deactivate$/i }));

    await waitFor(() => expect(updateTablet).toHaveBeenCalledWith('t1', { isActive: false }));
  });

  it('offers a copy-token action per row', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<TabletsPage />);
    await screen.findByText('Registrar Front Kiosk');

    expect(
      screen.getByRole('button', { name: /copy activation token for registrar front kiosk/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('TAB-ABCD1234')).toBeInTheDocument();
  });
});
