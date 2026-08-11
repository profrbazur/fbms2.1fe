import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsPage from './SettingsPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/settingsApi.js', () => ({
  fetchSettings: vi.fn(),
  updateSettings: vi.fn(),
  uploadLogo: vi.fn(),
}));

import { useAuth } from '../../../hooks/useAuth.js';
import { fetchSettings, updateSettings, uploadLogo } from '../api/settingsApi.js';

const SETTINGS = {
  universityName: 'Feedback Management System Demo University',
  address: 'Development Address',
  contactNumber: '+63 2 8888 0000',
  email: 'admin@fbms.test',
  contactPerson: 'FBMS Administrator',
  primaryColor: '#002E1F',
  secondaryColor: '#5F5E5E',
  logoUrl: '',
  logoOriginalName: '',
  logoUploadedAt: null,
  mobileHeartbeatIntervalSeconds: 300,
  mobileMinAppVersion: '1.0.0',
  feedbackSessionTimeoutSeconds: 120,
  defaultTrendWindowDays: 7,
  defaultPaginationSize: 20,
  timezone: 'Asia/Manila',
  dateFormat: 'YYYY-MM-DD',
  timeFormat: '12h',
  defaultSatisfactionTarget: 4,
};

function mockAsRole(role) {
  useAuth.mockReturnValue({ user: { role, departmentId: role === 'super_admin' ? null : 'd1' } });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('SettingsPage', () => {
  it('renders institution fields from the API', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    render(<SettingsPage />);

    expect(await screen.findByDisplayValue('Feedback Management System Demo University')).toBeInTheDocument();
  });

  it('shows a loading state before data resolves', async () => {
    mockAsRole('super_admin');
    let resolvePromise;
    fetchSettings.mockReturnValue(new Promise((resolve) => { resolvePromise = resolve; }));

    render(<SettingsPage />);
    expect(screen.queryByDisplayValue('Feedback Management System Demo University')).not.toBeInTheDocument();

    resolvePromise({ data: { data: { settings: SETTINGS } } });
    expect(await screen.findByDisplayValue('Feedback Management System Demo University')).toBeInTheDocument();
  });

  it('renders an error state with a retry action when the request fails', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockRejectedValue(new Error('Network error'));

    render(<SettingsPage />);

    expect(await screen.findByText(/unable to load settings/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('shows Save/Reset controls and enabled inputs for Super Admin', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    render(<SettingsPage />);
    const nameInput = await screen.findByDisplayValue('Feedback Management System Demo University');

    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reset changes/i })).toBeInTheDocument();
    expect(nameInput).not.toBeDisabled();
  });

  it('hides Save/Reset controls and disables inputs for a Department Head (read-only)', async () => {
    mockAsRole('department_head');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    render(<SettingsPage />);
    const nameInput = await screen.findByDisplayValue('Feedback Management System Demo University');

    expect(screen.queryByRole('button', { name: /save changes/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /reset changes/i })).not.toBeInTheDocument();
    expect(nameInput).toBeDisabled();
  });

  it('hides Save/Reset controls for Personnel (read-only)', async () => {
    mockAsRole('personnel');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    render(<SettingsPage />);
    await screen.findByDisplayValue('Feedback Management System Demo University');

    expect(screen.queryByRole('button', { name: /save changes/i })).not.toBeInTheDocument();
  });

  it('disables Save until a field actually changes, then enables it', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    const user = userEvent.setup();
    render(<SettingsPage />);
    const nameInput = await screen.findByDisplayValue('Feedback Management System Demo University');

    expect(screen.getByRole('button', { name: /save changes/i })).toBeDisabled();

    await user.clear(nameInput);
    await user.type(nameInput, 'Renamed University');

    expect(screen.getByRole('button', { name: /save changes/i })).not.toBeDisabled();
  });

  it('saves changes and shows a success message', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });
    updateSettings.mockResolvedValue({
      data: { data: { settings: { ...SETTINGS, contactPerson: 'New Admin' } } },
    });

    const user = userEvent.setup();
    render(<SettingsPage />);
    const contactPersonInput = await screen.findByDisplayValue('FBMS Administrator');

    await user.clear(contactPersonInput);
    await user.type(contactPersonInput, 'New Admin');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => expect(updateSettings).toHaveBeenCalled());
    expect(await screen.findByText(/settings updated successfully/i)).toBeInTheDocument();
  });

  it('shows field-level validation errors returned by the API', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });
    updateSettings.mockRejectedValue({
      response: {
        data: {
          message: 'Validation failed.',
          errors: [{ field: 'email', message: 'Email must be a valid email address.' }],
        },
      },
    });

    const user = userEvent.setup();
    render(<SettingsPage />);
    const emailInput = await screen.findByDisplayValue('admin@fbms.test');

    await user.clear(emailInput);
    await user.type(emailInput, 'not-an-email');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText('Email must be a valid email address.')).toBeInTheDocument();
  });

  it('resets a dirty form back to the last saved values via Reset Changes', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    const user = userEvent.setup();
    render(<SettingsPage />);
    const nameInput = await screen.findByDisplayValue('Feedback Management System Demo University');

    await user.clear(nameInput);
    await user.type(nameInput, 'Temporary Name');
    await user.click(screen.getByRole('button', { name: /reset changes/i }));
    await user.click(await screen.findByRole('button', { name: /^discard$/i }));

    expect(await screen.findByDisplayValue('Feedback Management System Demo University')).toBeInTheDocument();
  });

  it('registers a beforeunload guard while dirty and removes it once saved', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });
    // Resolves with the actual post-edit value, so the saved `settings`
    // matches the dirty `form` and isDirty correctly flips back to false.
    updateSettings.mockResolvedValue({
      data: { data: { settings: { ...SETTINGS, contactPerson: 'New Admin' } } },
    });

    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    const user = userEvent.setup();
    render(<SettingsPage />);
    const contactPersonInput = await screen.findByDisplayValue('FBMS Administrator');

    expect(addSpy).not.toHaveBeenCalledWith('beforeunload', expect.any(Function));

    await user.clear(contactPersonInput);
    await user.type(contactPersonInput, 'New Admin');
    await waitFor(() => expect(addSpy).toHaveBeenCalledWith('beforeunload', expect.any(Function)));

    await user.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => expect(removeSpy).toHaveBeenCalledWith('beforeunload', expect.any(Function)));

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it('uploads a logo and reflects it immediately, independent of the Save button', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });
    uploadLogo.mockResolvedValue({
      data: { data: { settings: { ...SETTINGS, logoUrl: '/uploads/logos/logo-123.png' } } },
    });

    const user = userEvent.setup();
    render(<SettingsPage />);
    await screen.findByDisplayValue('Feedback Management System Demo University');

    await user.click(screen.getByRole('tab', { name: 'Branding' }));
    const file = new File(['fake-image-bytes'], 'logo.png', { type: 'image/png' });
    const input = screen.getByLabelText(/upload logo/i);

    await user.upload(input, file);

    await waitFor(() => expect(uploadLogo).toHaveBeenCalledWith(file));
    expect(await screen.findByText(/logo updated successfully/i)).toBeInTheDocument();
  });

  it('renders the live branding preview reflecting in-progress color changes', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    const user = userEvent.setup();
    render(<SettingsPage />);
    await screen.findByDisplayValue('Feedback Management System Demo University');

    await user.click(screen.getByRole('tab', { name: 'Preview' }));

    expect(screen.getByText('Live Theme Preview')).toBeInTheDocument();
    expect(screen.getByText('Current Logo')).toBeInTheDocument();
  });

  it('renders the Satisfaction Target field on the Operations tab and allows editing it (V2.8)', async () => {
    mockAsRole('super_admin');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    const user = userEvent.setup();
    render(<SettingsPage />);
    await screen.findByDisplayValue('Feedback Management System Demo University');

    await user.click(screen.getByRole('tab', { name: 'Operations' }));

    const targetInput = screen.getByLabelText(/default satisfaction target/i);
    expect(targetInput).toHaveValue(4);

    await user.clear(targetInput);
    await user.type(targetInput, '4.2');

    expect(screen.getByRole('button', { name: /save changes/i })).not.toBeDisabled();
  });

  it('disables the logo upload control for a scoped role', async () => {
    mockAsRole('personnel');
    fetchSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });

    const user = userEvent.setup();
    render(<SettingsPage />);
    await screen.findByDisplayValue('Feedback Management System Demo University');

    await user.click(screen.getByRole('tab', { name: 'Branding' }));

    expect(screen.queryByRole('button', { name: /save/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /upload logo/i })).toBeDisabled();
  });
});
