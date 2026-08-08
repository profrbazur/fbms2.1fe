import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RequireRole from './RequireRole.jsx';

vi.mock('../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));

import { useAuth } from '../hooks/useAuth.js';

function renderGated(roles) {
  return render(
    <MemoryRouter initialEntries={['/administration/audit-logs']}>
      <Routes>
        <Route
          path="/administration/audit-logs"
          element={
            <RequireRole roles={roles}>
              <p>Audit Logs Content</p>
            </RequireRole>
          }
        />
        <Route path="/403" element={<p>Forbidden Page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('RequireRole', () => {
  it('renders the gated content when the user has an allowed role', () => {
    useAuth.mockReturnValue({ user: { role: 'super_admin' } });

    renderGated(['super_admin']);

    expect(screen.getByText('Audit Logs Content')).toBeInTheDocument();
    expect(screen.queryByText('Forbidden Page')).not.toBeInTheDocument();
  });

  it('redirects a Department Head to /403 when the page is Super Admin only', () => {
    useAuth.mockReturnValue({ user: { role: 'department_head' } });

    renderGated(['super_admin']);

    expect(screen.getByText('Forbidden Page')).toBeInTheDocument();
    expect(screen.queryByText('Audit Logs Content')).not.toBeInTheDocument();
  });

  it('redirects Personnel to /403 when the page is Super Admin only', () => {
    useAuth.mockReturnValue({ user: { role: 'personnel' } });

    renderGated(['super_admin']);

    expect(screen.getByText('Forbidden Page')).toBeInTheDocument();
    expect(screen.queryByText('Audit Logs Content')).not.toBeInTheDocument();
  });

  it('redirects when no user is present', () => {
    useAuth.mockReturnValue({ user: null });

    renderGated(['super_admin']);

    expect(screen.getByText('Forbidden Page')).toBeInTheDocument();
  });
});
