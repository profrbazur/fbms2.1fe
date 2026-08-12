import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NotificationBell from './NotificationBell.jsx';

vi.mock('../api/notificationsApi.js', () => ({ fetchNotifications: vi.fn() }));

import { fetchNotifications } from '../api/notificationsApi.js';

const NOTIFICATIONS_RESPONSE = {
  notifications: [
    {
      id: 'device-offline:t1',
      type: 'device_offline',
      severity: 'warning',
      title: 'Registrar Main Counter Kiosk is offline',
      message: 'Tablet at Registrar Main Counter is currently offline.',
      scope: { departmentId: 'd1', departmentName: 'Registrar', locationId: 'l1', locationName: 'Registrar Main Counter', tabletId: 't1' },
      metadata: { deviceCode: 'REG-TAB-01', lastSeen: null },
    },
    {
      id: 'satisfaction-below-target:d1',
      type: 'satisfaction_below_target',
      severity: 'danger',
      title: 'Registrar satisfaction is below target',
      message: 'Registrar satisfaction is below its configured target.',
      scope: { departmentId: 'd1', departmentName: 'Registrar' },
      metadata: { actual: 3.9, target: 4, variance: -0.1 },
    },
  ],
  counts: { total: 2, deviceOffline: 1, satisfactionBelowTarget: 1, repeatedLowRating: 0 },
};

const EMPTY_RESPONSE = { notifications: [], counts: { total: 0, deviceOffline: 0, satisfactionBelowTarget: 0, repeatedLowRating: 0 } };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('NotificationBell', () => {
  it('renders the bell button', async () => {
    fetchNotifications.mockResolvedValue({ data: { data: EMPTY_RESPONSE } });
    render(<NotificationBell />);
    expect(await screen.findByRole('button', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('shows an active-notifications indicator dot when notifications exist, and none when empty', async () => {
    fetchNotifications.mockResolvedValue({ data: { data: NOTIFICATIONS_RESPONSE } });
    render(<NotificationBell />);

    await waitFor(() => expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument());
    expect(await screen.findByLabelText('2 active notifications')).toBeInTheDocument();
  });

  it('does not show an indicator dot when there are no active notifications', async () => {
    fetchNotifications.mockResolvedValue({ data: { data: EMPTY_RESPONSE } });
    render(<NotificationBell />);

    await waitFor(() => expect(fetchNotifications).toHaveBeenCalled());
    expect(screen.queryByLabelText(/active notification/)).not.toBeInTheDocument();
  });

  it('opens the dropdown on click and lists notifications with severity badges', async () => {
    fetchNotifications.mockResolvedValue({ data: { data: NOTIFICATIONS_RESPONSE } });
    const user = userEvent.setup();
    render(<NotificationBell />);

    await user.click(await screen.findByRole('button', { name: 'Notifications' }));

    expect(await screen.findByText('Registrar Main Counter Kiosk is offline')).toBeInTheDocument();
    expect(screen.getByText('Registrar satisfaction is below target')).toBeInTheDocument();
    expect(screen.getByText('Warning')).toBeInTheDocument();
    expect(screen.getByText('Attention')).toBeInTheDocument();
  });

  it('shows an empty state when there are no active notifications', async () => {
    fetchNotifications.mockResolvedValue({ data: { data: EMPTY_RESPONSE } });
    const user = userEvent.setup();
    render(<NotificationBell />);

    await user.click(await screen.findByRole('button', { name: 'Notifications' }));

    expect(await screen.findByText('No active notifications')).toBeInTheDocument();
  });

  it('shows a loading state before the first response resolves', async () => {
    let resolveFetch;
    fetchNotifications.mockReturnValue(new Promise((resolve) => { resolveFetch = resolve; }));
    const user = userEvent.setup();
    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.getByText('Loading notifications…')).toBeInTheDocument();

    resolveFetch({ data: { data: EMPTY_RESPONSE } });
    await screen.findByText('No active notifications');
  });

  it('shows an error message when the request fails', async () => {
    fetchNotifications.mockRejectedValue(new Error('Network error'));
    const user = userEvent.setup();
    render(<NotificationBell />);

    await waitFor(() => expect(fetchNotifications).toHaveBeenCalled());
    await user.click(screen.getByRole('button', { name: 'Notifications' }));

    expect(await screen.findByText('Unable to load notifications.')).toBeInTheDocument();
  });

  it('closes the dropdown when clicking outside', async () => {
    fetchNotifications.mockResolvedValue({ data: { data: EMPTY_RESPONSE } });
    const user = userEvent.setup();
    render(
      <div>
        <NotificationBell />
        <button type="button">Outside</button>
      </div>,
    );

    await user.click(await screen.findByRole('button', { name: 'Notifications' }));
    expect(await screen.findByRole('menu')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes the dropdown on Escape', async () => {
    fetchNotifications.mockResolvedValue({ data: { data: EMPTY_RESPONSE } });
    const user = userEvent.setup();
    render(<NotificationBell />);

    await user.click(await screen.findByRole('button', { name: 'Notifications' }));
    expect(await screen.findByRole('menu')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
