import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ServiceTypesSection from './ServiceTypesSection.jsx';

vi.mock('../api/departmentsApi.js', () => ({
  fetchDepartments: vi.fn(),
  fetchDepartment: vi.fn(),
  createDepartment: vi.fn(),
  updateDepartment: vi.fn(),
}));
vi.mock('../api/serviceTypesApi.js', () => ({
  fetchServiceTypes: vi.fn(),
  fetchServiceType: vi.fn(),
  createServiceType: vi.fn(),
  updateServiceType: vi.fn(),
}));

import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchServiceTypes, createServiceType } from '../api/serviceTypesApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', description: '', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', description: '', isActive: true },
];

const SERVICE_TYPES = [
  {
    _id: 's1',
    name: 'Enrollment / Registration',
    code: 'REG-SVC-01',
    departmentId: 'd1',
    description: '',
    isActive: true,
    sortOrder: 1,
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchServiceTypes.mockResolvedValue({
    data: { data: { serviceTypes: SERVICE_TYPES, pagination: { page: 1, limit: 10, total: 1, pages: 1 } } },
  });
});

describe('ServiceTypesSection', () => {
  it('renders service type rows with resolved department name', async () => {
    render(<ServiceTypesSection canManage />);

    expect(await screen.findByText('Enrollment / Registration')).toBeInTheDocument();
    expect(screen.getByText('REG-SVC-01')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar' })).toBeInTheDocument();
  });

  it('shows an empty state with no results', async () => {
    fetchServiceTypes.mockResolvedValue({
      data: { data: { serviceTypes: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<ServiceTypesSection canManage />);

    expect(await screen.findByText(/no service types have been created yet/i)).toBeInTheDocument();
  });

  it('shows validation feedback when creating with missing fields', async () => {
    const user = userEvent.setup();
    render(<ServiceTypesSection canManage />);

    await user.click(await screen.findByRole('button', { name: /add service type/i }));
    await user.click(screen.getByRole('button', { name: /save service type/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(createServiceType).not.toHaveBeenCalled();
  });

  it('does not render management controls for a read-only role', async () => {
    render(<ServiceTypesSection canManage={false} />);

    await screen.findByText('Enrollment / Registration');
    expect(screen.queryByRole('button', { name: /add service type/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by department/i)).not.toBeInTheDocument();
  });

  it('lets Super Admin select a department when creating a service type', async () => {
    const user = userEvent.setup();
    render(<ServiceTypesSection canManage />);

    await user.click(await screen.findByRole('button', { name: /add service type/i }));

    const dialog = screen.getByRole('dialog');
    const departmentSelect = within(dialog).getByLabelText(/^department$/i);
    expect(departmentSelect).toBeInTheDocument();
    expect(within(dialog).getByRole('option', { name: 'Registrar' })).toBeInTheDocument();
    expect(within(dialog).getByRole('option', { name: 'Library' })).toBeInTheDocument();
  });

  it('locks the department field when editing an existing service type', async () => {
    const user = userEvent.setup();
    render(<ServiceTypesSection canManage />);

    await user.click(await screen.findByRole('button', { name: /edit enrollment \/ registration/i }));

    const dialog = screen.getByRole('dialog');
    const departmentSelect = within(dialog).getByLabelText(/^department$/i);
    expect(departmentSelect).toBeDisabled();
  });
});
