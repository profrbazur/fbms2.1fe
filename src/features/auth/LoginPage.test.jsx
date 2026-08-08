import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext.jsx';
import LoginPage from './LoginPage.jsx';

vi.mock('./authApi.js', () => ({
  loginRequest: vi.fn(),
  fetchCurrentUser: vi.fn(),
  logoutRequest: vi.fn(),
}));

import { loginRequest } from './authApi.js';

function renderLoginPage() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<p>Dashboard Placeholder</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('LoginPage', () => {
  it('renders accessible email and password fields and a submit button', () => {
    renderLoginPage();

    expect(
      screen.getByLabelText(/institutional email or username/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('does not call the login API when required fields are empty', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(loginRequest).not.toHaveBeenCalled();
  });

  it('displays the backend error message on failed login', async () => {
    loginRequest.mockRejectedValueOnce({
      response: { data: { message: 'Invalid email or password.' } },
    });

    const user = userEvent.setup();
    renderLoginPage();

    await user.type(
      screen.getByLabelText(/institutional email or username/i),
      'wrong@fbms.test',
    );
    await user.type(screen.getByLabelText(/^password$/i), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password.',
    );
  });

  it('calls the login API and navigates to /dashboard on success', async () => {
    loginRequest.mockResolvedValueOnce({
      data: {
        data: {
          token: 'fake.jwt.token',
          user: { displayName: 'Test User', role: 'super_admin' },
        },
      },
    });

    const user = userEvent.setup();
    renderLoginPage();

    await user.type(
      screen.getByLabelText(/institutional email or username/i),
      'superadmin@fbms.test',
    );
    await user.type(screen.getByLabelText(/^password$/i), 'Passw0rd!123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(loginRequest).toHaveBeenCalledWith('superadmin@fbms.test', 'Passw0rd!123');
    expect(await screen.findByText('Dashboard Placeholder')).toBeInTheDocument();
  });

  it('disables the submit button while a request is in flight to prevent duplicate submissions', async () => {
    let resolveLogin;
    loginRequest.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveLogin = resolve;
      }),
    );

    const user = userEvent.setup();
    renderLoginPage();

    await user.type(
      screen.getByLabelText(/institutional email or username/i),
      'superadmin@fbms.test',
    );
    await user.type(screen.getByLabelText(/^password$/i), 'Passw0rd!123');

    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    await user.click(submitButton);
    expect(loginRequest).toHaveBeenCalledTimes(1);

    resolveLogin({
      data: { data: { token: 't', user: { displayName: 'X', role: 'personnel' } } },
    });
  });
});
