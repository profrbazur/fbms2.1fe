import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TabletFormModal from './TabletFormModal.jsx';

vi.mock('../api/tabletsApi.js', () => ({
  createTablet: vi.fn(),
  updateTablet: vi.fn(),
}));
vi.mock('../api/locationsApi.js', () => ({
  fetchLocations: vi.fn(),
}));

import { createTablet, updateTablet } from '../api/tabletsApi.js';
import { fetchLocations } from '../api/locationsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const REGISTRAR_LOCATIONS = [
  { _id: 'l1', name: 'Registrar Main Counter', code: 'REG-LOC-01', departmentId: 'd1', isActive: true },
];

const EXISTING_TABLET = {
  _id: 't1',
  deviceName: 'Registrar Front Kiosk',
  deviceCode: 'REG-TAB-01',
  departmentId: 'd1',
  locationId: 'l1',
  serialNumber: 'SN-001',
  activationToken: 'TAB-ABCD1234',
  isActive: true,
  lastSeen: null,
  appVersion: '1.2.0',
  androidVersion: '13',
  notes: 'Near the entrance.',
};

function fillRequiredFields(user, { deviceCode = 'REG-TAB-99' } = {}) {
  return Promise.resolve()
    .then(() => user.type(screen.getByLabelText(/device name/i), 'New Kiosk'))
    .then(() => user.type(screen.getByLabelText(/device code/i), deviceCode))
    .then(() => user.selectOptions(screen.getByLabelText(/^department$/i), 'd1'))
    .then(() => screen.findByRole('option', { name: /registrar main counter/i }))
    .then(() => user.selectOptions(screen.getByLabelText(/assigned location/i), 'l1'));
}

beforeEach(() => {
  vi.clearAllMocks();
  fetchLocations.mockResolvedValue({ data: { data: { locations: REGISTRAR_LOCATIONS } } });
});

describe('TabletFormModal', () => {
  it('shows required-field validation when submitting an empty create form', async () => {
    const user = userEvent.setup();
    render(
      <TabletFormModal open tablet={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /save tablet/i }));

    expect(await screen.findByText(/device name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/device code is required/i)).toBeInTheDocument();
    expect(createTablet).not.toHaveBeenCalled();
  });

  it('calls the create API with a valid form, sending only locationId (not departmentId)', async () => {
    const onSaved = vi.fn();
    createTablet.mockResolvedValueOnce({ data: { data: { tablet: { _id: 'new1' } } } });

    const user = userEvent.setup();
    render(
      <TabletFormModal open tablet={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={onSaved} />,
    );

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /save tablet/i }));

    expect(createTablet).toHaveBeenCalledWith(
      expect.objectContaining({
        deviceName: 'New Kiosk',
        deviceCode: 'REG-TAB-99',
        locationId: 'l1',
      }),
    );
    const sentPayload = createTablet.mock.calls[0][0];
    expect(sentPayload).not.toHaveProperty('departmentId');
    expect(sentPayload).not.toHaveProperty('activationToken');
    expect(onSaved).toHaveBeenCalledWith({ _id: 'new1' });
  });

  it('disables the location select until a department is chosen', () => {
    render(
      <TabletFormModal open tablet={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    expect(screen.getByLabelText(/assigned location/i)).toBeDisabled();
  });

  it('displays a duplicate device-code error from the server', async () => {
    createTablet.mockRejectedValueOnce({
      response: { data: { message: 'A tablet with that device code already exists.' } },
    });

    const user = userEvent.setup();
    render(
      <TabletFormModal open tablet={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /save tablet/i }));

    expect(
      await screen.findByText(/a tablet with that device code already exists/i),
    ).toBeInTheDocument();
  });

  it('loads existing data in edit mode and disables the device code field', async () => {
    render(
      <TabletFormModal
        open
        tablet={EXISTING_TABLET}
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );

    expect(screen.getByLabelText(/device code/i)).toHaveValue('REG-TAB-01');
    expect(screen.getByLabelText(/device code/i)).toBeDisabled();
    expect(screen.getByLabelText(/device name/i)).toHaveValue('Registrar Front Kiosk');
    expect(await screen.findByLabelText(/assigned location/i)).toHaveValue('l1');
  });

  it('does not display any activation-token input field (server-generated only)', () => {
    render(
      <TabletFormModal
        open
        tablet={EXISTING_TABLET}
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );

    expect(screen.queryByLabelText(/activation token/i)).not.toBeInTheDocument();
  });

  it('submits an edit with the updated fields', async () => {
    updateTablet.mockResolvedValueOnce({ data: { data: { tablet: { _id: 't1' } } } });

    const user = userEvent.setup();
    render(
      <TabletFormModal
        open
        tablet={EXISTING_TABLET}
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );

    await user.clear(screen.getByLabelText(/device name/i));
    await user.type(screen.getByLabelText(/device name/i), 'Renamed Kiosk');
    await user.click(screen.getByRole('button', { name: /save tablet/i }));

    expect(updateTablet).toHaveBeenCalledWith(
      't1',
      expect.objectContaining({ deviceName: 'Renamed Kiosk', locationId: 'l1' }),
    );
  });

  it('disables the submit button while saving to prevent duplicate submissions', async () => {
    let resolveCreate;
    createTablet.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveCreate = resolve;
      }),
    );

    const user = userEvent.setup();
    render(
      <TabletFormModal open tablet={null} departments={DEPARTMENTS} onClose={vi.fn()} onSaved={vi.fn()} />,
    );

    await fillRequiredFields(user);
    const saveButton = screen.getByRole('button', { name: /save tablet/i });
    await user.click(saveButton);

    expect(saveButton).toBeDisabled();
    resolveCreate({ data: { data: { tablet: { _id: 'new1' } } } });
  });
});
