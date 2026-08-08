import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeveloperPortalPage from './DeveloperPortalPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/developerPortalApi.js', () => ({ reloadCanonicalDataset: vi.fn() }));

import { useAuth } from '../../../hooks/useAuth.js';
import { reloadCanonicalDataset } from '../api/developerPortalApi.js';

function mockAsRole(role) {
  useAuth.mockReturnValue({ user: { role, departmentId: role === 'super_admin' ? null : 'd1' } });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('DeveloperPortalPage', () => {
  it('shows the page title and full documentation for every role', () => {
    mockAsRole('personnel');
    render(<DeveloperPortalPage />);

    expect(screen.getByText('Developer Portal')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Introduction' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Authentication' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Feedback Submission' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Frequently Asked Questions' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Reference Links' })).toBeInTheDocument();
  });

  it('renders a table of contents linking to every section', () => {
    mockAsRole('department_head');
    render(<DeveloperPortalPage />);

    const toc = screen.getByRole('navigation', { name: 'On this page' });
    expect(toc).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Feedback Submission' }).length).toBeGreaterThan(0);
  });

  it('hides the Reload Canonical Dataset card from Department Head and Personnel', () => {
    mockAsRole('department_head');
    const { rerender } = render(<DeveloperPortalPage />);
    expect(screen.queryByText('Reload Canonical Dataset')).not.toBeInTheDocument();

    mockAsRole('personnel');
    rerender(<DeveloperPortalPage />);
    expect(screen.queryByText('Reload Canonical Dataset')).not.toBeInTheDocument();
  });

  it('shows the API Explorer card, linking to Swagger UI, for every role', () => {
    mockAsRole('personnel');
    render(<DeveloperPortalPage />);

    expect(screen.getByRole('heading', { name: 'API Explorer (Swagger)' })).toBeInTheDocument();
    const explorerLink = screen.getByRole('link', { name: /open api explorer/i });
    expect(explorerLink).toHaveAttribute('href', expect.stringContaining('/api-docs'));
    expect(explorerLink).toHaveAttribute('target', '_blank');
    expect(explorerLink).toHaveAttribute('rel', expect.stringContaining('noopener'));

    const specLink = screen.getByRole('link', { name: 'openapi.json' });
    expect(specLink).toHaveAttribute('href', expect.stringContaining('/openapi.json'));
  });

  it('shows the Reload Canonical Dataset card for Super Admin only', () => {
    mockAsRole('super_admin');
    render(<DeveloperPortalPage />);

    expect(screen.getByRole('heading', { name: 'Reload Canonical Dataset' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload Canonical Dataset' })).toBeInTheDocument();
  });

  it('requires confirmation, then reloads and shows a success summary', async () => {
    mockAsRole('super_admin');
    reloadCanonicalDataset.mockResolvedValue({
      data: {
        data: { deletedSessions: 2, deletedAnswers: 7, restoredSessions: 3000, restoredAnswers: 10671 },
      },
    });
    const user = userEvent.setup();
    render(<DeveloperPortalPage />);

    await user.click(screen.getByRole('button', { name: 'Reload Canonical Dataset' }));
    expect(reloadCanonicalDataset).not.toHaveBeenCalled();

    expect(screen.getByText(/this cannot be undone/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reload Dataset' }));

    await waitFor(() => expect(reloadCanonicalDataset).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Removed 2 extra feedback session(s) (7 answer(s)); restored 3000 canonical session(s) (10671 answer(s))',
    );
  });

  it('shows an error message if the reload fails', async () => {
    mockAsRole('super_admin');
    reloadCanonicalDataset.mockRejectedValue({
      response: { data: { message: 'Canonical dataset file not found.' } },
    });
    const user = userEvent.setup();
    render(<DeveloperPortalPage />);

    await user.click(screen.getByRole('button', { name: 'Reload Canonical Dataset' }));
    await user.click(screen.getByRole('button', { name: 'Reload Dataset' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Canonical dataset file not found.');
  });
});
