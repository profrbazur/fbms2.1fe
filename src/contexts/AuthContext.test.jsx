import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from './AuthContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getStoredToken, setStoredToken } from '../utils/tokenStorage.js';

vi.mock('../features/auth/authApi.js', () => ({
  loginRequest: vi.fn(),
  fetchCurrentUser: vi.fn(),
  logoutRequest: vi.fn(),
}));

import { loginRequest, fetchCurrentUser, logoutRequest } from '../features/auth/authApi.js';

function TestConsumer() {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();

  return (
    <div>
      <p data-testid="loading">{String(isLoading)}</p>
      <p data-testid="authenticated">{String(isAuthenticated)}</p>
      <p data-testid="user">{user ? user.displayName : 'none'}</p>
      <button onClick={() => login('superadmin@fbms.test', 'Passw0rd!123')}>
        Login
      </button>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
}

function renderAuth() {
  return render(
    <AuthProvider>
      <TestConsumer />
    </AuthProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

describe('AuthContext', () => {
  it('restores a stored session by revalidating the token against /auth/me', async () => {
    setStoredToken('a-stored-token');
    fetchCurrentUser.mockResolvedValueOnce({
      data: { data: { user: { displayName: 'System Administrator', role: 'super_admin' } } },
    });

    renderAuth();

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('user')).toHaveTextContent('System Administrator');
  });

  it('clears an invalid stored session', async () => {
    setStoredToken('an-invalid-or-expired-token');
    fetchCurrentUser.mockRejectedValueOnce({ response: { status: 401 } });

    renderAuth();

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    expect(getStoredToken()).toBeNull();
  });

  it('logs out, clearing both the token and the user', async () => {
    loginRequest.mockResolvedValueOnce({
      data: { data: { token: 'fresh-token', user: { displayName: 'System Administrator' } } },
    });
    logoutRequest.mockResolvedValueOnce({});

    const user = userEvent.setup();
    renderAuth();

    await user.click(screen.getByText('Login'));
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));
    expect(getStoredToken()).toBe('fresh-token');

    await user.click(screen.getByText('Logout'));
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('false'));
    expect(getStoredToken()).toBeNull();
  });

  it('never persists the password or any password-like field in localStorage', async () => {
    loginRequest.mockResolvedValueOnce({
      data: {
        data: {
          token: 'fresh-token',
          user: { displayName: 'System Administrator', passwordHash: 'should-never-appear' },
        },
      },
    });

    const user = userEvent.setup();
    renderAuth();

    await user.click(screen.getByText('Login'));
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));

    const allStoredValues = Object.keys(localStorage)
      .map((key) => localStorage.getItem(key))
      .join(' ');

    expect(allStoredValues).not.toMatch(/Passw0rd!123/);
    expect(allStoredValues).not.toMatch(/passwordHash/i);
    expect(allStoredValues).not.toMatch(/should-never-appear/);
  });
});
