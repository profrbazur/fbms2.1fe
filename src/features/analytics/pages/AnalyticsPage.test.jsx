import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import AnalyticsPage from './AnalyticsPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../components/InstitutionAnalyticsView.jsx', () => ({ default: () => <p>Institution View Stub</p> }));
vi.mock('../components/OfficeAnalyticsView.jsx', () => ({ default: () => <p>Office View Stub</p> }));
vi.mock('../components/PersonalAnalyticsView.jsx', () => ({ default: () => <p>Personal View Stub</p> }));

import { useAuth } from '../../../hooks/useAuth.js';

function mockAsRole(role) {
  useAuth.mockReturnValue({ user: { role } });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('AnalyticsPage', () => {
  it('renders InstitutionAnalyticsView for super_admin', () => {
    mockAsRole('super_admin');
    render(<AnalyticsPage />);
    expect(screen.getByText('Institution View Stub')).toBeInTheDocument();
  });

  it('renders InstitutionAnalyticsView for senior_leadership', () => {
    mockAsRole('senior_leadership');
    render(<AnalyticsPage />);
    expect(screen.getByText('Institution View Stub')).toBeInTheDocument();
  });

  it('renders OfficeAnalyticsView for department_head', () => {
    mockAsRole('department_head');
    render(<AnalyticsPage />);
    expect(screen.getByText('Office View Stub')).toBeInTheDocument();
  });

  it('renders PersonalAnalyticsView for personnel', () => {
    mockAsRole('personnel');
    render(<AnalyticsPage />);
    expect(screen.getByText('Personal View Stub')).toBeInTheDocument();
  });
});
