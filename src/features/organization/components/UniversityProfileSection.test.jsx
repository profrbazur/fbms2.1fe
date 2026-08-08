import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UniversityProfileSection from './UniversityProfileSection.jsx';

vi.mock('../api/organizationApi.js', () => ({
  fetchOrganizationSettings: vi.fn(),
  updateOrganizationSettings: vi.fn(),
}));

import {
  fetchOrganizationSettings,
  updateOrganizationSettings,
} from '../api/organizationApi.js';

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

beforeEach(() => {
  vi.clearAllMocks();
  fetchOrganizationSettings.mockResolvedValue({ data: { data: { settings: SETTINGS } } });
});

describe('UniversityProfileSection', () => {
  it('renders read-only when canEdit is false, without an Edit button', async () => {
    render(<UniversityProfileSection canEdit={false} />);

    expect(await screen.findByText(SETTINGS.universityName)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit profile/i })).not.toBeInTheDocument();
  });

  it('shows validation feedback when a required field is cleared', async () => {
    const user = userEvent.setup();
    render(<UniversityProfileSection canEdit />);

    await user.click(await screen.findByRole('button', { name: /edit profile/i }));

    const nameInput = screen.getByLabelText(/university name/i);
    await user.clear(nameInput);

    updateOrganizationSettings.mockRejectedValueOnce({
      response: {
        data: {
          message: 'Validation failed.',
          errors: [{ field: 'universityName', message: 'universityName must be a non-empty string.' }],
        },
      },
    });

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(
      await screen.findByText(/universityName must be a non-empty string/i),
    ).toBeInTheDocument();
  });

  it('shows success feedback after a successful update', async () => {
    const user = userEvent.setup();
    render(<UniversityProfileSection canEdit />);

    await user.click(await screen.findByRole('button', { name: /edit profile/i }));

    updateOrganizationSettings.mockResolvedValueOnce({
      data: { data: { settings: { ...SETTINGS, contactPerson: 'New Admin' } } },
    });

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/updated successfully/i);
  });

  it('disables the submit button while saving to prevent duplicate submissions', async () => {
    const user = userEvent.setup();
    render(<UniversityProfileSection canEdit />);

    await user.click(await screen.findByRole('button', { name: /edit profile/i }));

    let resolveUpdate;
    updateOrganizationSettings.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveUpdate = resolve;
      }),
    );

    const saveButton = screen.getByRole('button', { name: /save changes/i });
    await user.click(saveButton);

    expect(saveButton).toBeDisabled();

    resolveUpdate({ data: { data: { settings: SETTINGS } } });
  });

  it('asks for confirmation before discarding unsaved changes', async () => {
    const user = userEvent.setup();
    render(<UniversityProfileSection canEdit />);

    await user.click(await screen.findByRole('button', { name: /edit profile/i }));
    await user.type(screen.getByLabelText(/contact person/i), ' Extra');
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));

    expect(await screen.findByText(/discard unsaved changes/i)).toBeInTheDocument();
  });
});
