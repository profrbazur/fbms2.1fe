import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrganizationPage from './OrganizationPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/organizationApi.js', () => ({
  fetchOrganizationSettings: vi.fn(),
  updateOrganizationSettings: vi.fn(),
}));
vi.mock('../api/departmentsApi.js', () => ({
  fetchDepartments: vi.fn(),
  fetchDepartment: vi.fn(),
  createDepartment: vi.fn(),
  updateDepartment: vi.fn(),
}));
vi.mock('../api/buildingsApi.js', () => ({
  fetchBuildings: vi.fn(),
  fetchBuilding: vi.fn(),
  createBuilding: vi.fn(),
  updateBuilding: vi.fn(),
}));
vi.mock('../api/locationsApi.js', () => ({
  fetchLocations: vi.fn(),
  fetchLocation: vi.fn(),
  createLocation: vi.fn(),
  updateLocation: vi.fn(),
}));
vi.mock('../api/serviceTypesApi.js', () => ({
  fetchServiceTypes: vi.fn(),
  fetchServiceType: vi.fn(),
  createServiceType: vi.fn(),
  updateServiceType: vi.fn(),
}));

import { useAuth } from '../../../hooks/useAuth.js';
import { fetchOrganizationSettings } from '../api/organizationApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchBuildings } from '../api/buildingsApi.js';
import { fetchLocations } from '../api/locationsApi.js';
import { fetchServiceTypes } from '../api/serviceTypesApi.js';

const SETTINGS = {
  _id: 's1',
  universityName: 'Feedback Management System Demo University',
  address: 'Development Address',
  contactNumber: 'Development Contact Number',
  email: 'admin@fbms.test',
  contactPerson: 'FBMS Administrator',
  primaryColor: '#002E1F',
  secondaryColor: '#5F5E5E',
  logoUrl: '',
};

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', description: 'Registrar Office', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', description: 'Library Services', isActive: true },
];

const BUILDINGS = [
  { _id: 'b1', name: 'Taft Campus', code: 'TAFT', description: '', isActive: true },
  { _id: 'b2', name: 'Design + Arts Campus', code: 'DAC', description: '', isActive: true },
];

const LOCATIONS = [
  {
    _id: 'l1',
    name: 'Registrar Main Counter',
    code: 'REG-LOC-01',
    departmentId: 'd1',
    buildingId: 'b1',
    description: '',
    isActive: true,
  },
];

const SERVICE_TYPES = [
  {
    _id: 'st1',
    name: 'Enrollment / Registration',
    code: 'REG-SVC-01',
    departmentId: 'd1',
    description: '',
    isActive: true,
    sortOrder: 1,
  },
];

function mockAsRole(role) {
  useAuth.mockReturnValue({ user: { role, departmentId: role === 'super_admin' ? null : 'd1' } });
}

function mockHappyResponses() {
  fetchOrganizationSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchBuildings.mockResolvedValue({ data: { data: { buildings: BUILDINGS } } });
  fetchLocations.mockResolvedValue({
    data: { data: { locations: LOCATIONS, pagination: { page: 1, limit: 10, total: 1, pages: 1 } } },
  });
  fetchServiceTypes.mockResolvedValue({
    data: { data: { serviceTypes: SERVICE_TYPES, pagination: { page: 1, limit: 10, total: 1, pages: 1 } } },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('OrganizationPage', () => {
  it('renders the five approved tabs (Profile, Departments, Buildings, Locations, Service Types)', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<OrganizationPage />);

    expect(screen.getByRole('tab', { name: /university profile/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /departments/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /buildings/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /locations/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /service types/i })).toBeInTheDocument();

    await waitFor(() => expect(screen.getByText(SETTINGS.universityName)).toBeInTheDocument());
  });

  it('renders a loading state before the profile resolves', () => {
    mockAsRole('super_admin');
    fetchOrganizationSettings.mockReturnValue(new Promise(() => {}));
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchBuildings.mockResolvedValue({ data: { data: { buildings: BUILDINGS } } });
    fetchLocations.mockResolvedValue({
      data: { data: { locations: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    const { container } = render(<OrganizationPage />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders an error state when the profile request fails', async () => {
    mockAsRole('super_admin');
    fetchOrganizationSettings.mockRejectedValue(new Error('Network error'));
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchBuildings.mockResolvedValue({ data: { data: { buildings: BUILDINGS } } });
    fetchLocations.mockResolvedValue({
      data: { data: { locations: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<OrganizationPage />);

    expect(await screen.findByText(/unable to load the university profile/i)).toBeInTheDocument();
  });

  it('shows administrative controls (Edit/Create) for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<OrganizationPage />);

    await waitFor(() => expect(screen.getByText(SETTINGS.universityName)).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /edit profile/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /departments/i }));
    expect(await screen.findByRole('button', { name: /add department/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /buildings/i }));
    expect(await screen.findByRole('button', { name: /add building/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /locations/i }));
    expect(await screen.findByRole('button', { name: /add location/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /service types/i }));
    expect(await screen.findByRole('button', { name: /add service type/i })).toBeInTheDocument();
  });

  it('gives Department Head read-only Service Types access (no Add Service Type button)', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<OrganizationPage />);

    await waitFor(() => expect(screen.getByText(SETTINGS.universityName)).toBeInTheDocument());

    await user.click(screen.getByRole('tab', { name: /service types/i }));
    expect(await screen.findByText('Enrollment / Registration')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add service type/i })).not.toBeInTheDocument();
  });

  it('hides administrative controls for a Department Head', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<OrganizationPage />);

    await waitFor(() => expect(screen.getByText(SETTINGS.universityName)).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: /edit profile/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /departments/i }));
    expect(await screen.findByText('Registrar')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add department/i })).not.toBeInTheDocument();
  });

  it('gives Senior Leadership read-only Building access (no Add Building button)', async () => {
    mockAsRole('senior_leadership');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<OrganizationPage />);

    await waitFor(() => expect(screen.getByText(SETTINGS.universityName)).toBeInTheDocument());

    await user.click(screen.getByRole('tab', { name: /buildings/i }));
    expect(await screen.findByText('Taft Campus')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add building/i })).not.toBeInTheDocument();
  });

  it('hides administrative controls for Personnel', async () => {
    mockAsRole('personnel');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<OrganizationPage />);

    await waitFor(() => expect(screen.getByText(SETTINGS.universityName)).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: /edit profile/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /locations/i }));
    expect(await screen.findByText('Registrar Main Counter')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add location/i })).not.toBeInTheDocument();
  });

  it('shows an empty state when no departments are returned', async () => {
    mockAsRole('super_admin');
    fetchOrganizationSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });
    fetchDepartments.mockResolvedValue({ data: { data: { departments: [] } } });
    fetchBuildings.mockResolvedValue({ data: { data: { buildings: BUILDINGS } } });
    fetchLocations.mockResolvedValue({
      data: { data: { locations: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    const user = userEvent.setup();
    render(<OrganizationPage />);

    await user.click(screen.getByRole('tab', { name: /departments/i }));
    expect(await screen.findByText(/no departments have been created yet/i)).toBeInTheDocument();
  });
});
