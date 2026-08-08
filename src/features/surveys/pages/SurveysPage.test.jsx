import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SurveysPage from './SurveysPage.jsx';

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }));
vi.mock('../api/surveysApi.js', () => ({
  fetchSurveysList: vi.fn(),
  fetchSurvey: vi.fn(),
  createSurvey: vi.fn(),
  updateSurvey: vi.fn(),
  publishSurvey: vi.fn(),
  unpublishSurvey: vi.fn(),
  archiveSurvey: vi.fn(),
  fetchSurveyQuestions: vi.fn(),
  createSurveyQuestion: vi.fn(),
  updateQuestion: vi.fn(),
}));
vi.mock('../api/departmentsApi.js', () => ({
  fetchDepartments: vi.fn(),
}));
vi.mock('../api/locationsApi.js', () => ({
  fetchLocations: vi.fn(),
}));

import { useAuth } from '../../../hooks/useAuth.js';
import {
  fetchSurveysList,
  publishSurvey,
  unpublishSurvey,
  archiveSurvey,
  fetchSurveyQuestions,
} from '../api/surveysApi.js';
import { fetchDepartments } from '../api/departmentsApi.js';
import { fetchLocations } from '../api/locationsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const SURVEYS = [
  {
    _id: 's1',
    title: 'General Service Feedback',
    description: 'System-wide feedback',
    departmentId: null,
    locationId: null,
    assignmentType: 'global',
    status: 'published',
    isPublished: true,
    isArchived: false,
    questionCount: 3,
  },
  {
    _id: 's2',
    title: 'Library Services Feedback',
    description: 'Library feedback',
    departmentId: 'd2',
    locationId: null,
    assignmentType: 'department',
    status: 'draft',
    isPublished: false,
    isArchived: false,
    questionCount: 3,
  },
];

function mockAsRole(role) {
  useAuth.mockReturnValue({ user: { role, departmentId: role === 'super_admin' ? null : 'd1' } });
}

function mockHappyResponses() {
  fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
  fetchLocations.mockResolvedValue({ data: { data: { locations: [] } } });
  fetchSurveysList.mockResolvedValue({
    data: { data: { surveys: SURVEYS, pagination: { page: 1, limit: 10, total: 2, pages: 1 } } },
  });
  fetchSurveyQuestions.mockResolvedValue({ data: { data: { questions: [] } } });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('SurveysPage', () => {
  it('renders survey data with status and question counts', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<SurveysPage />);

    expect(await screen.findByText('General Service Feedback')).toBeInTheDocument();
    expect(screen.getByText('Library Services Feedback')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Published' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Draft' })).toBeInTheDocument();
    expect(screen.getAllByText('3')).toHaveLength(2);
  });

  it('renders a loading state before data resolves', () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchSurveysList.mockReturnValue(new Promise(() => {}));

    const { container } = render(<SurveysPage />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders an error state when the request fails', async () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchSurveysList.mockRejectedValue(new Error('Network error'));

    render(<SurveysPage />);

    expect(await screen.findByText(/unable to load surveys/i)).toBeInTheDocument();
  });

  it('renders an empty state when no surveys are returned', async () => {
    mockAsRole('super_admin');
    fetchDepartments.mockResolvedValue({ data: { data: { departments: DEPARTMENTS } } });
    fetchSurveysList.mockResolvedValue({
      data: { data: { surveys: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } } },
    });

    render(<SurveysPage />);

    expect(await screen.findByText(/no surveys have been created yet/i)).toBeInTheDocument();
  });

  it('shows Create Survey and lifecycle row actions for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<SurveysPage />);
    await screen.findByText('General Service Feedback');

    expect(screen.getByRole('button', { name: /create survey/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit general service feedback/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /publish library services feedback/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /unpublish general service feedback/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /archive general service feedback/i })).toBeInTheDocument();
  });

  it('shows the department filter only for Super Admin', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    render(<SurveysPage />);
    await screen.findByText('General Service Feedback');

    expect(screen.getByLabelText(/filter by department/i)).toBeInTheDocument();
  });

  it('hides Create Survey, filters, and lifecycle actions for a Department Head (view-only)', async () => {
    mockAsRole('department_head');
    mockHappyResponses();

    render(<SurveysPage />);
    await screen.findByText('General Service Feedback');

    expect(screen.queryByRole('button', { name: /create survey/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by department/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit general service feedback/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /view general service feedback/i })).toBeInTheDocument();
  });

  it('hides lifecycle actions for a Personnel user', async () => {
    mockAsRole('personnel');
    mockHappyResponses();

    render(<SurveysPage />);
    await screen.findByText('General Service Feedback');

    expect(screen.queryByRole('button', { name: /publish/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /archive/i })).not.toBeInTheDocument();
  });

  it('requires confirmation before publishing a survey', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<SurveysPage />);
    await screen.findByText('General Service Feedback');

    await user.click(screen.getByRole('button', { name: /publish library services feedback/i }));

    expect(await screen.findByText(/publish survey\?/i)).toBeInTheDocument();
    expect(publishSurvey).not.toHaveBeenCalled();

    publishSurvey.mockResolvedValueOnce({ data: { data: { survey: { ...SURVEYS[1], isPublished: true } } } });
    await user.click(screen.getByRole('button', { name: /^publish$/i }));

    await waitFor(() => expect(publishSurvey).toHaveBeenCalledWith('s2'));
  });

  it('unpublishes immediately without a confirmation dialog', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();
    unpublishSurvey.mockResolvedValueOnce({ data: { data: { survey: { ...SURVEYS[0], isPublished: false } } } });

    const user = userEvent.setup();
    render(<SurveysPage />);
    await screen.findByText('General Service Feedback');

    await user.click(screen.getByRole('button', { name: /unpublish general service feedback/i }));

    await waitFor(() => expect(unpublishSurvey).toHaveBeenCalledWith('s1'));
  });

  it('requires confirmation before archiving a survey', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<SurveysPage />);
    await screen.findByText('General Service Feedback');

    await user.click(screen.getByRole('button', { name: /archive general service feedback/i }));

    expect(await screen.findByText(/archive survey\?/i)).toBeInTheDocument();
    expect(archiveSurvey).not.toHaveBeenCalled();

    archiveSurvey.mockResolvedValueOnce({ data: { data: { survey: { ...SURVEYS[0], isArchived: true } } } });
    await user.click(screen.getByRole('button', { name: /^archive$/i }));

    await waitFor(() => expect(archiveSurvey).toHaveBeenCalledWith('s1'));
  });

  it('opens the survey drawer when a row action is clicked', async () => {
    mockAsRole('super_admin');
    mockHappyResponses();

    const user = userEvent.setup();
    render(<SurveysPage />);
    await screen.findByText('General Service Feedback');

    await user.click(screen.getByRole('button', { name: /edit general service feedback/i }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});
