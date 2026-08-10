import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PersonnelPage from './PersonnelPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/personnelApi.js', () => ({
  fetchPersonnelList: vi.fn(),
  fetchPersonnel: vi.fn(),
  createPersonnel: vi.fn(),
  updatePersonnel: vi.fn(),
  fetchLinkableUsers: vi.fn(),
  regeneratePersonnelPin: vi.fn(),
}));
vi.mock('../api/departmentsApi.js', () => ({
  fetchDepartments: vi.fn(),
}));

import { useAuth } from '../../../hooks/useAuth.js';
import { fetchPersonnelList, updatePersonnel, regeneratePersonnelPin } from '../api/personnelApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const PERSONNEL = [
  {
    _id: 'p1',
    employeeNumber: 'REG-0001',
    firstName: 'Miguel',
    lastName: 'Santos',
    fullName: 'Miguel Santos',
    email: 'miguel.santos@fbms.test',
    contactNumber: '+63 917 000 0001',
    position: 'Registrar Department Head',
    departmentId: 'd1',
    userId: 'u1',
    isActive: true,
    pinSetAt: '2026-08-01T00:00:00.000Z',
  },
  {
    _id: 'p2',
    employeeNumber: 'LIB-0002',
    firstName: 'Joshua',
    lastName: 'Fernandez',
    fullName: 'Joshua Fernandez',
    email: 'joshua.fernandez@fbms.test',
    contactNumber: '',
    position: 'Library Staff',
    departmentId: 'd2',
    userId: null,
    isActive: true,
    pinSetAt: null,
  },
];

function mockAsRole(role) {
  useAuth.mockReturnValue({ user: { role, departmentId: role === 'super_admin' ? null : 'd1' } });
}

function mockHappyResponses() {
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchPersonnelList.mockResolvedValue({
    data: { data: { personnel: PERSONNEL, pagination: { page: 1, limit: 10, total: 2, pages: 1 } } },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('PersonnelPage', () => {
  it('renders personnel data with resolved department names', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<PersonnelPage />);

    expect(await screen.findByText('Miguel Santos')).toBeInTheDocument();
    expect(screen.getByText('REG-0001')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar' })).toBeInTheDocument();
    expect(screen.getByText('Joshua Fernandez')).toBeInTheDocument();
  });

  it('renders a loading state before data resolves', () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchPersonnelList.mockReturnValue(new Promise(() => {}));

    const { container } = render(<PersonnelPage />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders an error state when the request fails', async () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchPersonnelList.mockRejectedValue(new Error('Network error'));

    render(<PersonnelPage />);

    expect(await screen.findByText(/unable to load personnel/i)).toBeInTheDocument();
  });

  it('renders an empty state when no personnel are returned', async () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchPersonnelList.mockResolvedValue({
      data: { data: { personnel: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<PersonnelPage />);

    expect(await screen.findByText(/no personnel records have been created yet/i)).toBeInTheDocument();
  });

  it('exposes an accessible search input', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    expect(
      screen.getByLabelText(/search personnel by name, email, or employee number/i),
    ).toBeInTheDocument();
  });

  it('shows Add Personnel and administrative row actions for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    expect(screen.getByRole('button', { name: /add personnel/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit miguel santos/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /deactivate miguel santos/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /unlink account for miguel santos/i })).toBeInTheDocument();
  });

  it('shows the department and status filters only for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    expect(screen.getByLabelText(/filter by department/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by status/i)).toBeInTheDocument();
  });

  it('hides Add Personnel, filters, and administrative row actions for a Department Head', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    expect(screen.queryByRole('button', { name: /add personnel/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by department/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by status/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit miguel santos/i })).not.toBeInTheDocument();
  });

  it('hides administrative controls for a Personnel user', async () => {
    mockAsRole('personnel');
    mockHappyResponses();

    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    expect(screen.queryByRole('button', { name: /add personnel/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /deactivate miguel santos/i })).not.toBeInTheDocument();
  });

  it('requires confirmation before deactivating a personnel record', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    await user.click(screen.getByRole('button', { name: /deactivate miguel santos/i }));

    expect(await screen.findByText(/deactivate personnel\?/i)).toBeInTheDocument();
    expect(updatePersonnel).not.toHaveBeenCalled();

    updatePersonnel.mockResolvedValueOnce({ data: { data: { personnel: { ...PERSONNEL[0], isActive: false } } } });
    await user.click(screen.getByRole('button', { name: /^deactivate$/i }));

    await waitFor(() => expect(updatePersonnel).toHaveBeenCalledWith('p1', { isActive: false }));
  });

  it('shows Staff PIN status badges (V2.4)', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    expect(screen.getByText('PIN Set')).toBeInTheDocument();
    expect(screen.getByText('No PIN')).toBeInTheDocument();
  });

  it('shows a Regenerate PIN action for Super Admin, and it opens the confirmation dialog', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    const regenerateButton = screen.getByRole('button', {
      name: /regenerate staff pin for miguel santos/i,
    });
    expect(regenerateButton).toBeInTheDocument();

    await user.click(regenerateButton);

    expect(await screen.findByText(/regenerate staff pin\?/i)).toBeInTheDocument();
    expect(regeneratePersonnelPin).not.toHaveBeenCalled();
  });

  it('hides the Regenerate PIN action for non-Super Admin roles', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    expect(
      screen.queryByRole('button', { name: /regenerate staff pin for miguel santos/i }),
    ).not.toBeInTheDocument();
  });

  it('requires confirmation before unlinking an account', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<PersonnelPage />);
    await screen.findByText('Miguel Santos');

    await user.click(screen.getByRole('button', { name: /unlink account for miguel santos/i }));

    expect(await screen.findByText(/unlink account\?/i)).toBeInTheDocument();
    expect(updatePersonnel).not.toHaveBeenCalled();

    updatePersonnel.mockResolvedValueOnce({ data: { data: { personnel: { ...PERSONNEL[0], userId: null } } } });
    await user.click(screen.getByRole('button', { name: /^unlink$/i }));

    await waitFor(() => expect(updatePersonnel).toHaveBeenCalledWith('p1', { userId: null }));
  });
});
