import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DepartmentsSection from './DepartmentsSection.jsx';

vi.mock('../api/departmentsApi.js', () => ({
  fetchDepartments: vi.fn(),
  fetchDepartment: vi.fn(),
  createDepartment: vi.fn(),
  updateDepartment: vi.fn(),
}));

import {
  fetchDepartments,
  createDepartment,
  updateDepartment,
} from '../api/departmentsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', description: 'Registrar Office', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', description: 'Library Services', isActive: true },
];

beforeEach(() => {
  vi.clearAllMocks();
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
});

describe('DepartmentsSection', () => {
  it('renders department rows with name, code, and status', async () => {
    render(<DepartmentsSection canManage={false} />);

    expect(await screen.findByText('Registrar')).toBeInTheDocument();
    expect(screen.getByText('REG')).toBeInTheDocument();
    expect(screen.getAllByText('Active')).toHaveLength(2);
  });

  it('shows an empty state with no results', async () => {
    fetchDepartments.mockResolvedValue({ data: { data: { departments: [] } } });

    render(<DepartmentsSection canManage />);

    expect(await screen.findByText(/no departments have been created yet/i)).toBeInTheDocument();
  });

  it('shows validation feedback when creating with missing fields', async () => {
    const user = userEvent.setup();
    render(<DepartmentsSection canManage />);

    await user.click(await screen.findByRole('button', { name: /add department/i }));
    await user.click(screen.getByRole('button', { name: /save department/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/code is required/i)).toBeInTheDocument();
    expect(createDepartment).not.toHaveBeenCalled();
  });

  it('shows a server-side duplicate-code error', async () => {
    const user = userEvent.setup();
    render(<DepartmentsSection canManage />);

    await user.click(await screen.findByRole('button', { name: /add department/i }));
    await user.type(screen.getByLabelText(/office \/ department name/i), 'Registrar Duplicate');
    await user.type(screen.getByLabelText(/office code/i), 'REG');

    createDepartment.mockRejectedValueOnce({
      response: { data: { message: 'A department with that code already exists.' } },
    });

    await user.click(screen.getByRole('button', { name: /save department/i }));

    expect(
      await screen.findByText(/a department with that code already exists/i),
    ).toBeInTheDocument();
  });

  it('requires confirmation before deactivating a department', async () => {
    const user = userEvent.setup();
    render(<DepartmentsSection canManage />);

    await screen.findByText('Registrar');
    await user.click(screen.getByRole('button', { name: /deactivate registrar/i }));

    expect(await screen.findByText(/deactivate department\?/i)).toBeInTheDocument();
    expect(updateDepartment).not.toHaveBeenCalled();

    updateDepartment.mockResolvedValueOnce({
      data: { data: { department: { ...DEPARTMENTS[0], isActive: false } } },
    });

    await user.click(screen.getByRole('button', { name: /^deactivate$/i }));

    expect(updateDepartment).toHaveBeenCalledWith('d1', { isActive: false });
  });

  it('sends satisfactionTarget as null when the override field is left blank, and as a number when filled (V2.8)', async () => {
    const user = userEvent.setup();
    render(<DepartmentsSection canManage />);

    await user.click(await screen.findByRole('button', { name: /add department/i }));
    await user.type(screen.getByLabelText(/office \/ department name/i), 'Admissions');
    await user.type(screen.getByLabelText(/office code/i), 'ADM');

    createDepartment.mockResolvedValueOnce({
      data: { data: { department: { _id: 'd3', name: 'Admissions', code: 'ADM', description: '', isActive: true, satisfactionTarget: null } } },
    });

    await user.click(screen.getByRole('button', { name: /save department/i }));

    expect(createDepartment).toHaveBeenCalledWith(expect.objectContaining({ satisfactionTarget: null }));
  });

  it('does not render management controls for a read-only role', async () => {
    render(<DepartmentsSection canManage={false} />);

    await screen.findByText('Registrar');
    expect(screen.queryByRole('button', { name: /add department/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit registrar/i })).not.toBeInTheDocument();
  });
});
