import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegenerateTokenDialog from './RegenerateTokenDialog.jsx';

vi.mock('../api/tabletsApi.js', () => ({
  regenerateActivationToken: vi.fn(),
}));

import { regenerateActivationToken } from '../api/tabletsApi.js';

const TABLET = {
  _id: 't1',
  deviceName: 'Registrar Front Kiosk',
  deviceCode: 'REG-TAB-01',
  activationToken: 'TAB-OLD00001',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('RegenerateTokenDialog', () => {
  it('shows a confirmation step naming the tablet before regenerating', () => {
    render(
      <RegenerateTokenDialog open tablet={TABLET} onClose={vi.fn()} onRegenerated={vi.fn()} />,
    );

    expect(screen.getByText(/regenerate activation token\?/i)).toBeInTheDocument();
    expect(screen.getByText(/registrar front kiosk/i)).toBeInTheDocument();
    expect(regenerateActivationToken).not.toHaveBeenCalled();
  });

  it('does not call the API when cancelled', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <RegenerateTokenDialog open tablet={TABLET} onClose={onClose} onRegenerated={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(regenerateActivationToken).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('regenerates the token and shows the new value once confirmed', async () => {
    regenerateActivationToken.mockResolvedValueOnce({
      data: { data: { tablet: { ...TABLET, activationToken: 'TAB-NEW00001' } } },
    });
    const onRegenerated = vi.fn();

    const user = userEvent.setup();
    render(
      <RegenerateTokenDialog open tablet={TABLET} onClose={vi.fn()} onRegenerated={onRegenerated} />,
    );

    await user.click(screen.getByRole('button', { name: /^regenerate$/i }));

    expect(await screen.findByText('TAB-NEW00001')).toBeInTheDocument();
    expect(screen.queryByText('TAB-OLD00001')).not.toBeInTheDocument();
    expect(onRegenerated).toHaveBeenCalledWith(
      expect.objectContaining({ activationToken: 'TAB-NEW00001' }),
    );
  });

  it('shows an error message when regeneration fails', async () => {
    regenerateActivationToken.mockRejectedValueOnce({
      response: { data: { message: 'Unable to regenerate the activation token.' } },
    });

    const user = userEvent.setup();
    render(
      <RegenerateTokenDialog open tablet={TABLET} onClose={vi.fn()} onRegenerated={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /^regenerate$/i }));

    expect(await screen.findByText(/unable to regenerate the activation token/i)).toBeInTheDocument();
  });
});
