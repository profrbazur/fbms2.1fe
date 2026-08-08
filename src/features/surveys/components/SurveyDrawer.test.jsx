import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SurveyDrawer from './SurveyDrawer.jsx';

vi.mock('../api/surveysApi.js', () => ({
  createSurvey: vi.fn(),
  updateSurvey: vi.fn(),
  fetchSurveyQuestions: vi.fn(),
  createSurveyQuestion: vi.fn(),
  updateQuestion: vi.fn(),
}));
vi.mock('../api/locationsApi.js', () => ({
  fetchLocations: vi.fn(),
}));

import { createSurvey, updateSurvey, fetchSurveyQuestions } from '../api/surveysApi.js';
import { fetchLocations } from '../api/locationsApi.js';

const DEPARTMENTS = [
  { _id: 'd1', name: 'Registrar', code: 'REG', isActive: true },
  { _id: 'd2', name: 'Library', code: 'LIB', isActive: true },
];

const DRAFT_SURVEY = {
  _id: 's1',
  title: 'Draft Survey',
  description: 'A draft survey',
  departmentId: 'd1',
  locationId: null,
  assignmentType: 'department',
  status: 'draft',
  isPublished: false,
  isArchived: false,
  questionCount: 1,
};

const PUBLISHED_SURVEY = { ...DRAFT_SURVEY, _id: 's2', status: 'published', isPublished: true };
const ARCHIVED_SURVEY = { ...DRAFT_SURVEY, _id: 's3', status: 'archived', isArchived: true };

const QUESTIONS = [
  { _id: 'q1', surveyId: 's1', questionText: 'How was your visit?', questionType: 'rating', required: true, order: 1, options: [] },
];

beforeEach(() => {
  vi.clearAllMocks();
  fetchLocations.mockResolvedValue({ data: { data: { locations: [] } } });
  fetchSurveyQuestions.mockResolvedValue({ data: { data: { questions: [] } } });
});

describe('SurveyDrawer — create mode', () => {
  it('shows only Survey Details until the survey is created', () => {
    render(
      <SurveyDrawer
        open
        survey={null}
        canManage
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onChanged={vi.fn()}
      />,
    );

    expect(screen.getByLabelText(/survey title/i)).toBeInTheDocument();
    expect(screen.queryByText(/^questions/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create survey/i })).toBeInTheDocument();
  });

  it('requires a title before creating', async () => {
    const user = userEvent.setup();
    render(
      <SurveyDrawer open survey={null} canManage departments={DEPARTMENTS} onClose={vi.fn()} onChanged={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /create survey/i }));

    expect(await screen.findByText(/title is required/i)).toBeInTheDocument();
    expect(createSurvey).not.toHaveBeenCalled();
  });

  it('creating a Global survey sends no departmentId/locationId', async () => {
    createSurvey.mockResolvedValueOnce({ data: { data: { survey: { ...DRAFT_SURVEY, assignmentType: 'global', departmentId: null } } } });

    const user = userEvent.setup();
    render(
      <SurveyDrawer open survey={null} canManage departments={DEPARTMENTS} onClose={vi.fn()} onChanged={vi.fn()} />,
    );

    await user.type(screen.getByLabelText(/survey title/i), 'New Global Survey');
    await user.click(screen.getByRole('button', { name: /create survey/i }));

    await waitFor(() =>
      expect(createSurvey).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'New Global Survey' }),
      ),
    );
    const sentPayload = createSurvey.mock.calls[0][0];
    expect(sentPayload).not.toHaveProperty('departmentId');
    expect(sentPayload).not.toHaveProperty('locationId');
  });

  it('reveals the Questions section immediately after the survey is created', async () => {
    createSurvey.mockResolvedValueOnce({ data: { data: { survey: DRAFT_SURVEY } } });

    const user = userEvent.setup();
    render(
      <SurveyDrawer open survey={null} canManage departments={DEPARTMENTS} onClose={vi.fn()} onChanged={vi.fn()} />,
    );

    await user.type(screen.getByLabelText(/survey title/i), 'Draft Survey');
    await user.click(screen.getByRole('button', { name: /create survey/i }));

    expect(await screen.findByRole('heading', { name: /questions/i })).toBeInTheDocument();
  });
});

describe('SurveyDrawer — editing a draft survey', () => {
  it('shows editable details and an Add Question control', async () => {
    fetchSurveyQuestions.mockResolvedValue({ data: { data: { questions: QUESTIONS } } });

    render(
      <SurveyDrawer
        open
        survey={DRAFT_SURVEY}
        canManage
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onChanged={vi.fn()}
      />,
    );

    // In an editable (draft) survey, questions render as editable form
    // fields (QuestionEditorRow), not read-only text — the question
    // text appears as an input's value, not as plain textContent.
    expect(await screen.findByDisplayValue(/how was your visit/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/survey title/i)).not.toBeDisabled();
    expect(screen.getByRole('button', { name: /add question/i })).toBeInTheDocument();
  });

  it('saves updated details via the API', async () => {
    updateSurvey.mockResolvedValueOnce({ data: { data: { survey: { ...DRAFT_SURVEY, title: 'Renamed Survey' } } } });

    const user = userEvent.setup();
    render(
      <SurveyDrawer
        open
        survey={DRAFT_SURVEY}
        canManage
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onChanged={vi.fn()}
      />,
    );

    await screen.findByLabelText(/survey title/i);
    await user.clear(screen.getByLabelText(/survey title/i));
    await user.type(screen.getByLabelText(/survey title/i), 'Renamed Survey');
    await user.click(screen.getByRole('button', { name: /save details/i }));

    await waitFor(() =>
      expect(updateSurvey).toHaveBeenCalledWith('s1', expect.objectContaining({ title: 'Renamed Survey' })),
    );
  });
});

describe('SurveyDrawer — published/archived surveys are read-only', () => {
  it('disables Survey Details fields and hides Add Question for a published survey', async () => {
    fetchSurveyQuestions.mockResolvedValue({ data: { data: { questions: QUESTIONS } } });

    render(
      <SurveyDrawer
        open
        survey={PUBLISHED_SURVEY}
        canManage
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onChanged={vi.fn()}
      />,
    );

    expect(await screen.findByText(/this survey is published/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/survey title/i)).toBeDisabled();
    expect(screen.queryByRole('button', { name: /add question/i })).not.toBeInTheDocument();
    expect(screen.getByText(/how was your visit/i)).toBeInTheDocument(); // read-only preview
  });

  it('shows an archived, read-only message for an archived survey', async () => {
    render(
      <SurveyDrawer
        open
        survey={ARCHIVED_SURVEY}
        canManage
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onChanged={vi.fn()}
      />,
    );

    expect(await screen.findByText(/archived surveys are read-only/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/survey title/i)).toBeDisabled();
  });
});

describe('SurveyDrawer — view-only (non-admin) access', () => {
  it('always renders read-only, even for a draft survey', async () => {
    fetchSurveyQuestions.mockResolvedValue({ data: { data: { questions: QUESTIONS } } });

    render(
      <SurveyDrawer
        open
        survey={DRAFT_SURVEY}
        canManage={false}
        departments={DEPARTMENTS}
        onClose={vi.fn()}
        onChanged={vi.fn()}
      />,
    );

    expect(await screen.findByText(/how was your visit/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/survey title/i)).toBeDisabled();
    expect(screen.queryByRole('button', { name: /save details/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add question/i })).not.toBeInTheDocument();
  });
});
