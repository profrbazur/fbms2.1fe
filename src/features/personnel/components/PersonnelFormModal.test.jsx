import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PersonnelFormModal from './PersonnelFormModal.jsx';

vi.mock('../api/personnelApi.js', () => ({
  createPersonnel: vi.fn(),
  updatePersonnel: vi.fn(),
  fetchLinkableUsers: vi.fn(),
}));

import { createPersonnel, updatePersonnel, fetchLinkableUsers } from '../api/personnelApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const LINKABLE_USERS = [
  { id: 'u1', displayName: 'Registrar Head', email: 'registrar.head@fbms.test', role: 'department_head', departmentId: 'd1', isActive: true, isLinked: true },
  { id: 'u2', displayName: 'Free Registrar Staff', email: 'free.staff@fbms.test', role: 'personnel', departmentId: 'd1', isActive: true, isLinked: false },
];

const EXISTING_PERSONNEL = {
  _id: 'p1',
  employeeNumber: 'REG-0001',
  firstName: 'Miguel',
  middleName: '',
  lastName: 'Santos',
  suffix: '',
  email: 'miguel.santos@fbms.test',
  contactNumber: '+63 917 000 0001',
  position: 'Registrar Department Head',
  departmentId: 'd1',
  userId: 'u1',
  isActive: true,
};

function fillRequiredFields(user, { employeeNumber = 'REG-9999' } = {}) {
  return Promise.resolve()
    .then(() => user.type(screen.getByLabelText(/employee number/i), employeeNumber))
    .then(() => user.type(screen.getByLabelText(/^last name$/i), 'Doe'))
    .then(() => user.type(screen.getByLabelText(/^first name$/i), 'John'))
    .then(() => user.type(screen.getByLabelText(/^email$/i), 'john.doe@fbms.test'))
    .then(() => user.type(screen.getByLabelText(/^position$/i), 'Staff'))
    .then(() => user.selectOptions(screen.getByLabelText(/^department$/i), 'd1'));
}

beforeEach(() => {
  vi.clearAllMocks();
  fetchLinkableUsers.mockResolvedValue({ data: { data: { users: LINKABLE_USERS } } });
});

describe('PersonnelFormModal', () => {
  it('does not render password, confirm-password, or role/permission fields', () => {
    render(
      <PersonnelFormModal open personnel={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    expect(screen.queryByLabelText(/^password$/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/confirm password/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/role/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/permission/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/institutional role/i)).not.toBeInTheDocument();
  });

  it('shows required-field validation when submitting an empty create form', async () => {
    const user = userEvent.setup();
    render(
      <PersonnelFormModal open personnel={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /save personnel/i }));

    expect(await screen.findByText(/employee number is required/i)).toBeInTheDocument();
    expect(screen.getByText(/first name is required/i)).toBeInTheDocument();
    expect(createPersonnel).not.toHaveBeenCalled();
  });

  it('calls the create API with a valid form', async () => {
    const onSaved = vi.fn();
    createPersonnel.mockResolvedValueOnce({ data: { data: { personnel: { _id: 'new1' } } } });

    const user = userEvent.setup();
    render(
      <PersonnelFormModal open personnel={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={onSaved} />,
    );

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /save personnel/i }));

    expect(createPersonnel).toHaveBeenCalledWith(
      expect.objectContaining({
        employeeNumber: 'REG-9999',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@fbms.test',
        departmentId: 'd1',
        userId: null,
      }),
    );
    expect(onSaved).toHaveBeenCalledWith({ _id: 'new1' });
  });

  it('displays a duplicate employee-number error from the server', async () => {
    createPersonnel.mockRejectedValueOnce({
      response: { data: { message: 'A personnel record with that employeeNumber already exists.' } },
    });

    const user = userEvent.setup();
    render(
      <PersonnelFormModal open personnel={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    await fillRequiredFields(user, { employeeNumber: 'REG-0001' });
    await user.click(screen.getByRole('button', { name: /save personnel/i }));

    expect(
      await screen.findByText(/a personnel record with that employeeNumber already exists/i),
    ).toBeInTheDocument();
  });

  it('displays a duplicate email error from the server', async () => {
    createPersonnel.mockRejectedValueOnce({
      response: { data: { message: 'A personnel record with that email already exists.' } },
    });

    const user = userEvent.setup();
    render(
      <PersonnelFormModal open personnel={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /save personnel/i }));

    expect(await screen.findByText(/a personnel record with that email already exists/i)).toBeInTheDocument();
  });

  it('displays a linked-user conflict error from the server', async () => {
    createPersonnel.mockRejectedValueOnce({
      response: { data: { message: 'This user is already linked to another personnel record.' } },
    });

    const user = userEvent.setup();
    render(
      <PersonnelFormModal open personnel={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /save personnel/i }));

    expect(
      await screen.findByText(/this user is already linked to another personnel record/i),
    ).toBeInTheDocument();
  });

  it('loads existing data in edit mode and disables the employee number field', async () => {
    render(
      <PersonnelFormModal
        open
        personnel={EXISTING_PERSONNEL}
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );

    expect(screen.getByLabelText(/employee number/i)).toHaveValue('REG-0001');
    expect(screen.getByLabelText(/employee number/i)).toBeDisabled();
    expect(screen.getByLabelText(/^last name$/i)).toHaveValue('Santos');
    expect(screen.getByLabelText(/^email$/i)).toHaveValue('miguel.santos@fbms.test');
  });

  it('offers the eligible linked user in edit mode and submits the selected link', async () => {
    updatePersonnel.mockResolvedValueOnce({ data: { data: { personnel: { _id: 'p1' } } } });

    const user = userEvent.setup();
    render(
      <PersonnelFormModal
        open
        personnel={EXISTING_PERSONNEL}
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );

    await screen.findByRole('option', { name: /free registrar staff/i });
    await user.selectOptions(screen.getByLabelText(/linked account/i), 'u2');
    await user.click(screen.getByRole('button', { name: /save personnel/i }));

    expect(updatePersonnel).toHaveBeenCalledWith(
      'p1',
      expect.objectContaining({ userId: 'u2' }),
    );
  });

  it('disables the submit button while saving to prevent duplicate submissions', async () => {
    let resolveCreate;
    createPersonnel.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveCreate = resolve;
      }),
    );

    const user = userEvent.setup();
    render(
      <PersonnelFormModal open personnel={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    await fillRequiredFields(user);
    const saveButton = screen.getByRole('button', { name: /save personnel/i });
    await user.click(saveButton);

    expect(saveButton).toBeDisabled();
    resolveCreate({ data: { data: { personnel: { _id: 'new1' } } } });
  });
});
