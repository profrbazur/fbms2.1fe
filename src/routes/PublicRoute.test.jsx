import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PublicRoute from './PublicRoute.jsx';

vi.mock('../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));

import { useAuth } from '../hooks/useAuth.js';

function renderPublic() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<p>Login Page</p>} />
        </Route>
        <Route path="/dashboard" element={<p>Dashboard Content</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('PublicRoute', () => {
  it('renders the public page for an unauthenticated user', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, isLoading: false });

    renderPublic();

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects an already-authenticated user away from /login to /dashboard', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, isLoading: false });

    renderPublic();

    expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });
});
