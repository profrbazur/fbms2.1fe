import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegeneratePinDialog from './RegeneratePinDialog.jsx';

vi.mock('../api/personnelApi.js', () => ({
  regeneratePersonnelPin: vi.fn(),
}));

import { regeneratePersonnelPin } from '../api/personnelApi.js';

const PERSONNEL = {
  _id: 'p1',
  employeeNumber: 'REG-0002',
  fullName: 'Andrea Reyes',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('RegeneratePinDialog', () => {
  it('shows a confirmation step naming the personnel record before regenerating', () => {
    render(
      <RegeneratePinDialog open personnel={PERSONNEL} onClose={vi.fn()} onRegenerated={vi.fn()} />,
    );

    expect(screen.getByText(/regenerate staff pin\?/i)).toBeInTheDocument();
    expect(screen.getByText(/andrea reyes/i)).toBeInTheDocument();
    expect(regeneratePersonnelPin).not.toHaveBeenCalled();
  });

  it('does not call the API when cancelled', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <RegeneratePinDialog open personnel={PERSONNEL} onClose={onClose} onRegenerated={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(regeneratePersonnelPin).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('regenerates the PIN and shows the new plaintext value exactly once', async () => {
    regeneratePersonnelPin.mockResolvedValueOnce({
      data: { data: { pin: '048213', personnel: { ...PERSONNEL, pinSetAt: '2026-08-10T00:00:00.000Z' } } },
    });
    const onRegenerated = vi.fn();

    const user = userEvent.setup();
    render(
      <RegeneratePinDialog open personnel={PERSONNEL} onClose={vi.fn()} onRegenerated={onRegenerated} />,
    );

    await user.click(screen.getByRole('button', { name: /^regenerate$/i }));

    expect(await screen.findByText('048213')).toBeInTheDocument();
    expect(onRegenerated).toHaveBeenCalledWith(
      expect.objectContaining({ pinSetAt: '2026-08-10T00:00:00.000Z' }),
    );
  });

  it('never renders a pinHash anywhere in the dialog', async () => {
    regeneratePersonnelPin.mockResolvedValueOnce({
      data: { data: { pin: '048213', personnel: { ...PERSONNEL, pinSetAt: '2026-08-10T00:00:00.000Z' } } },
    });

    const user = userEvent.setup();
    const { container } = render(
      <RegeneratePinDialog open personnel={PERSONNEL} onClose={vi.fn()} onRegenerated={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /^regenerate$/i }));
    await screen.findByText('048213');

    expect(container.innerHTML).not.toMatch(/pinHash/i);
  });

  it('shows an error message when regeneration fails', async () => {
    regeneratePersonnelPin.mockRejectedValueOnce({
      response: { data: { message: 'Unable to regenerate the Staff PIN.' } },
    });

    const user = userEvent.setup();
    render(
      <RegeneratePinDialog open personnel={PERSONNEL} onClose={vi.fn()} onRegenerated={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /^regenerate$/i }));

    expect(await screen.findByText(/unable to regenerate the staff pin/i)).toBeInTheDocument();
  });
});
