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

  // V2.2: Senior Leadership is a global read-only role, not a Super Admin
  // variant — it must be redirected away from Super-Admin-only pages
  // (Audit Logs) exactly like Department Head/Personnel, with no
  // accidental inherited privilege.
  it('redirects Senior Leadership to /403 when the page is Super Admin only', () => {
    useAuth.mockReturnValue({ user: { role: 'senior_leadership' } });

    renderGated(['super_admin']);

    expect(screen.getByText('Forbidden Page')).toBeInTheDocument();
    expect(screen.queryByText('Audit Logs Content')).not.toBeInTheDocument();
  });

  // V2.2: Settings is gated to exclude Senior Leadership specifically
  // (unlike Audit Logs, every other role — Super Admin/Department
  // Head/Personnel — is allowed).
  it('redirects Senior Leadership to /403 when the page excludes it from an otherwise-broad allow list', () => {
    useAuth.mockReturnValue({ user: { role: 'senior_leadership' } });

    renderGated(['super_admin', 'department_head', 'personnel']);

    expect(screen.getByText('Forbidden Page')).toBeInTheDocument();
  });

  it('renders the gated content for Department Head/Personnel when the page excludes only Senior Leadership', () => {
    useAuth.mockReturnValue({ user: { role: 'department_head' } });

    renderGated(['super_admin', 'department_head', 'personnel']);

    expect(screen.getByText('Audit Logs Content')).toBeInTheDocument();
  });
});
