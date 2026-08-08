import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AuditLogsPage from './AuditLogsPage.jsx';

vi.mock('../api/auditLogsApi.js', () => ({
  fetchAuditLogList: vi.fn(),
  fetchAuditLogDetail: vi.fn(),
}));
vi.mock('../api/departmentsApi.js', () => ({ fetchDepartments: vi.fn() }));

import { fetchAuditLogList, fetchAuditLogDetail } from '../api/auditLogsApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const AUDIT_LOGS = [
  {
    _id: 'a1',
    actorDisplayName: 'System Administrator',
    actorEmail: 'superadmin@fbms.test',
    actorRole: 'super_admin',
    action: 'tablet.regenerate_token',
    entityType: 'tablet',
    entityLabel: 'Registrar Front Kiosk',
    departmentId: 'd1',
    outcome: 'success',
    createdAt: '2026-08-06T09:15:00.000Z',
  },
  {
    _id: 'a2',
    actorDisplayName: 'Registrar Department Head',
    actorEmail: 'registrar.head@fbms.test',
    actorRole: 'department_head',
    action: 'auth.login',
    entityType: 'auth',
    entityLabel: 'registrar.head@fbms.test',
    departmentId: null,
    outcome: 'success',
    createdAt: '2026-08-06T08:00:00.000Z',
  },
];

const AUDIT_LOG_DETAIL = {
  _id: 'a1',
  actorDisplayName: 'System Administrator',
  actorEmail: 'superadmin@fbms.test',
  actorRole: 'super_admin',
  action: 'tablet.regenerate_token',
  entityType: 'tablet',
  entityLabel: 'Registrar Front Kiosk',
  departmentId: 'd1',
  outcome: 'success',
  ipAddress: '127.0.0.1',
  createdAt: '2026-08-06T09:15:00.000Z',
  metadata: { note: 'Activation token regenerated.' },
};

function mockHappyResponses() {
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchAuditLogList.mockResolvedValue({
    data: { data: { auditLogs: AUDIT_LOGS, pagination: { page: 1, limit: 10, total: 2, pages: 1 } } },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('AuditLogsPage', () => {
  it('renders the audit log table with actor, action, module, and outcome columns', async () => {
    mockHappyResponses();

    render(<AuditLogsPage />);

    expect(await screen.findByText('System Administrator')).toBeInTheDocument();
    expect(screen.getByText('Registrar Department Head')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Activation Token Regenerated' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getAllByText('success')).toHaveLength(2);
  });

  it('renders a loading state before data resolves', () => {
    mockHappyResponses();
    fetchAuditLogList.mockReturnValue(new Promise(() => {}));

    const { container } = render(<AuditLogsPage />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders an error state when the request fails, with a retry action', async () => {
    mockHappyResponses();
    fetchAuditLogList.mockRejectedValue(new Error('Network error'));

    render(<AuditLogsPage />);

    expect(await screen.findByText(/unable to load audit logs/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('renders an empty state when no audit log entries are returned', async () => {
    mockHappyResponses();
    fetchAuditLogList.mockResolvedValue({
      data: { data: { auditLogs: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<AuditLogsPage />);

    expect(await screen.findByText(/no administrative activity has been recorded yet/i)).toBeInTheDocument();
  });

  it('renders pagination controls when more than one page exists', async () => {
    mockHappyResponses();
    fetchAuditLogList.mockResolvedValue({
      data: { data: { auditLogs: AUDIT_LOGS, pagination: { page: 1, limit: 10, total: 25, pages: 3 } } },
    });

    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
  });

  it('has no Add, Edit, Delete, or Clear controls anywhere (strictly read-only)', async () => {
    mockHappyResponses();

    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');

    expect(screen.queryByRole('button', { name: /^add$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^edit$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^delete$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument();
  });

  it('sends a search request', async () => {
    mockHappyResponses();

    const user = userEvent.setup();
    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');

    await user.type(screen.getByLabelText(/search audit logs/i), 'superadmin');

    await waitFor(() =>
      expect(fetchAuditLogList).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'superadmin' }),
      ),
    );
  });

  it('filters by action', async () => {
    mockHappyResponses();

    const user = userEvent.setup();
    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');

    await user.selectOptions(screen.getByLabelText(/filter by action/i), 'auth.login');

    await waitFor(() =>
      expect(fetchAuditLogList).toHaveBeenLastCalledWith(
        expect.objectContaining({ action: 'auth.login' }),
      ),
    );
  });

  it('filters by module', async () => {
    mockHappyResponses();

    const user = userEvent.setup();
    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');

    await user.selectOptions(screen.getByLabelText(/filter by module/i), 'tablet');

    await waitFor(() =>
      expect(fetchAuditLogList).toHaveBeenLastCalledWith(
        expect.objectContaining({ entityType: 'tablet' }),
      ),
    );
  });

  it('filters by department', async () => {
    mockHappyResponses();

    const user = userEvent.setup();
    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');

    await user.selectOptions(screen.getByLabelText(/filter by department/i), 'd1');

    await waitFor(() =>
      expect(fetchAuditLogList).toHaveBeenLastCalledWith(
        expect.objectContaining({ departmentId: 'd1' }),
      ),
    );
  });

  it('sends dateFrom/dateTo filters', async () => {
    mockHappyResponses();

    const user = userEvent.setup();
    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');

    await user.type(screen.getByLabelText(/^from$/i), '2026-08-01');
    await user.type(screen.getByLabelText(/^to$/i), '2026-08-06');

    await waitFor(() => {
      const lastCall = fetchAuditLogList.mock.calls.at(-1)[0];
      expect(lastCall.dateFrom).toContain('2026-08-01');
      expect(lastCall.dateTo).toContain('2026-08-06');
    });
  });

  it('opens the details drawer and renders safe, structured metadata', async () => {
    mockHappyResponses();
    fetchAuditLogDetail.mockResolvedValue({ data: { data: { auditLog: AUDIT_LOG_DETAIL } } });

    const user = userEvent.setup();
    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');

    await user.click(screen.getAllByRole('button', { name: /view details for/i })[0]);

    const dialog = await screen.findByRole('dialog');
    expect(fetchAuditLogDetail).toHaveBeenCalledWith('a1');
    expect(within(dialog).getByText('Activation token regenerated.')).toBeInTheDocument();
    expect(within(dialog).getByText(/read-only/i)).toBeInTheDocument();
  });

  it('the details drawer has no edit or delete controls', async () => {
    mockHappyResponses();
    fetchAuditLogDetail.mockResolvedValue({ data: { data: { auditLog: AUDIT_LOG_DETAIL } } });

    const user = userEvent.setup();
    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');
    await user.click(screen.getAllByRole('button', { name: /view details for/i })[0]);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).queryByRole('button', { name: /^save$/i })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: /^delete$/i })).not.toBeInTheDocument();
  });

  it('never renders a raw JSON blob for metadata (structured key/value rendering)', async () => {
    mockHappyResponses();
    fetchAuditLogDetail.mockResolvedValue({ data: { data: { auditLog: AUDIT_LOG_DETAIL } } });

    const user = userEvent.setup();
    render(<AuditLogsPage />);
    await screen.findByText('System Administrator');
    await user.click(screen.getAllByRole('button', { name: /view details for/i })[0]);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).queryByText(/^\{.*\}$/)).not.toBeInTheDocument();
  });
});
