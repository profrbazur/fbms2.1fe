import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LocationsSection from './LocationsSection.jsx';

vi.mock('../api/departmentsApi.js', () => ({
  fetchDepartments: vi.fn(),
  fetchDepartment: vi.fn(),
  createDepartment: vi.fn(),
  updateDepartment: vi.fn(),
}));
vi.mock('../api/locationsApi.js', () => ({
  fetchLocations: vi.fn(),
  fetchLocation: vi.fn(),
  createLocation: vi.fn(),
  updateLocation: vi.fn(),
}));

import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations, createLocation } from '../api/locationsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', description: '', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', description: '', isActive: true },
];

const LOCATIONS = [
  {
    _id: 'l1',
    name: 'Registrar Main Counter',
    code: 'REG-LOC-01',
    departmentId: 'd1',
    description: '',
    isActive: true,
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchLocations.mockResolvedValue({
    data: { data: { locations: LOCATIONS, pagination: { page: 1, limit: 10, total: 1, pages: 1 } } },
  });
});

describe('LocationsSection', () => {
  it('renders location rows with resolved department name', async () => {
    render(<LocationsSection canManage />);

    expect(await screen.findByText('Registrar Main Counter')).toBeInTheDocument();
    expect(screen.getByText('REG-LOC-01')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Registrar' })).toBeInTheDocument();
  });

  it('shows an empty state with no results', async () => {
    fetchLocations.mockResolvedValue({
      data: { data: { locations: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<LocationsSection canManage />);

    expect(await screen.findByText(/no locations have been created yet/i)).toBeInTheDocument();
  });

  it('shows validation feedback when creating with missing fields', async () => {
    const user = userEvent.setup();
    render(<LocationsSection canManage />);

    await user.click(await screen.findByRole('button', { name: /add location/i }));
    await user.click(screen.getByRole('button', { name: /save location/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(createLocation).not.toHaveBeenCalled();
  });

  it('does not render management controls for a read-only role', async () => {
    render(<LocationsSection canManage={false} />);

    await screen.findByText('Registrar Main Counter');
    expect(screen.queryByRole('button', { name: /add location/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by department/i)).not.toBeInTheDocument();
  });
});
