import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuestionEditorRow from './QuestionEditorRow.jsx';

vi.mock('../api/surveysApi.js', () => ({
  createSurveyQuestion: vi.fn(),
  updateQuestion: vi.fn(),
}));

import { createSurveyQuestion, updateQuestion } from '../api/surveysApi.js';

const EXISTING_QUESTION = {
  _id: 'q1',
  surveyId: 's1',
  questionText: 'How was your visit?',
  questionType: 'rating',
  required: true,
  order: 1,
  options: [],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('QuestionEditorRow — create mode', () => {
  it('shows a cancel (discard) action and no order field', () => {
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByRole('button', { name: /discard new question/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/^order$/i)).not.toBeInTheDocument();
  });

  it('requires question text before submitting', async () => {
    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /add question/i }));

    expect(await screen.findByText(/question text is required/i)).toBeInTheDocument();
    expect(createSurveyQuestion).not.toHaveBeenCalled();
  });

  it('creates a rating question with default type', async () => {
    createSurveyQuestion.mockResolvedValueOnce({ data: { data: { question: { _id: 'new1' } } } });
    const onSaved = vi.fn();

    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={onSaved} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/new question text/i), 'How satisfied are you?');
    await user.click(screen.getByRole('button', { name: /add question/i }));

    expect(createSurveyQuestion).toHaveBeenCalledWith(
      's1',
      expect.objectContaining({ questionText: 'How satisfied are you?', questionType: 'rating', required: false }),
    );
    expect(onSaved).toHaveBeenCalledWith({ _id: 'new1' });
  });

  it('switching to multiple_choice reveals the options editor and validates option count', async () => {
    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/new question text/i), 'Which service?');
    await user.selectOptions(screen.getByLabelText(/response type/i), 'multiple_choice');

    expect(screen.getByLabelText('Option 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Option 2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add question/i }));
    expect(await screen.findByText(/at least 2 non-empty options are required/i)).toBeInTheDocument();
    expect(createSurveyQuestion).not.toHaveBeenCalled();
  });

  it('creates a multiple_choice question with valid options', async () => {
    createSurveyQuestion.mockResolvedValueOnce({ data: { data: { question: { _id: 'new2' } } } });

    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/new question text/i), 'Which service?');
    await user.selectOptions(screen.getByLabelText(/response type/i), 'multiple_choice');
    await user.type(screen.getByLabelText('Option 1'), 'Enrollment');
    await user.type(screen.getByLabelText('Option 2'), 'Records');
    await user.click(screen.getByRole('button', { name: /add question/i }));

    expect(createSurveyQuestion).toHaveBeenCalledWith(
      's1',
      expect.objectContaining({ options: ['Enrollment', 'Records'] }),
    );
  });

  // V2.5 — Service Quality Category
  it('shows the Service Quality Category selector for a rating question (default type)', () => {
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByLabelText(/service quality category/i)).toBeInTheDocument();
  });

  it('hides the Service Quality Category selector for a non-rating question', async () => {
    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    await user.selectOptions(screen.getByLabelText(/response type/i), 'yes_no');

    expect(screen.queryByLabelText(/service quality category/i)).not.toBeInTheDocument();
  });

  it('creates a rating question with a selected category', async () => {
    createSurveyQuestion.mockResolvedValueOnce({ data: { data: { question: { _id: 'new3' } } } });

    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/new question text/i), 'How courteous was the staff?');
    await user.selectOptions(screen.getByLabelText(/service quality category/i), 'courtesy');
    await user.click(screen.getByRole('button', { name: /add question/i }));

    expect(createSurveyQuestion).toHaveBeenCalledWith(
      's1',
      expect.objectContaining({ serviceQualityCategory: 'courtesy' }),
    );
  });

  it('sends serviceQualityCategory: null when no category is selected', async () => {
    createSurveyQuestion.mockResolvedValueOnce({ data: { data: { question: { _id: 'new4' } } } });

    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/new question text/i), 'General rating question');
    await user.click(screen.getByRole('button', { name: /add question/i }));

    expect(createSurveyQuestion).toHaveBeenCalledWith(
      's1',
      expect.objectContaining({ serviceQualityCategory: null }),
    );
  });

  it('does not send serviceQualityCategory at all for a non-rating question', async () => {
    createSurveyQuestion.mockResolvedValueOnce({ data: { data: { question: { _id: 'new5' } } } });

    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={null} onSaved={vi.fn()} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/new question text/i), 'Any comments?');
    await user.selectOptions(screen.getByLabelText(/response type/i), 'long_text');
    await user.click(screen.getByRole('button', { name: /add question/i }));

    const [, payload] = createSurveyQuestion.mock.calls[0];
    expect(payload).not.toHaveProperty('serviceQualityCategory');
  });
});

describe('QuestionEditorRow — edit mode', () => {
  it('shows an editable order field and no cancel action', () => {
    render(<QuestionEditorRow surveyId="s1" question={EXISTING_QUESTION} questionNumber={1} onSaved={vi.fn()} />);

    expect(screen.getByLabelText(/^order$/i)).toHaveValue(1);
    expect(screen.queryByRole('button', { name: /discard new question/i })).not.toBeInTheDocument();
  });

  it('submits an update with the changed order', async () => {
    updateQuestion.mockResolvedValueOnce({ data: { data: { question: { ...EXISTING_QUESTION, order: 2 } } } });

    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={EXISTING_QUESTION} questionNumber={1} onSaved={vi.fn()} />);

    const orderInput = screen.getByLabelText(/^order$/i);
    await user.clear(orderInput);
    await user.type(orderInput, '2');
    await user.click(screen.getByRole('button', { name: /save question/i }));

    expect(updateQuestion).toHaveBeenCalledWith(
      'q1',
      expect.objectContaining({ order: 2 }),
    );
  });

  it('pre-fills the Service Quality Category selector from the existing question', () => {
    render(
      <QuestionEditorRow
        surveyId="s1"
        question={{ ...EXISTING_QUESTION, serviceQualityCategory: 'clarity' }}
        questionNumber={1}
        onSaved={vi.fn()}
      />,
    );

    expect(screen.getByLabelText(/service quality category/i)).toHaveValue('clarity');
  });

  it('clears serviceQualityCategory when switching to a non-rating type', async () => {
    updateQuestion.mockResolvedValueOnce({
      data: { data: { question: { ...EXISTING_QUESTION, questionType: 'short_text', serviceQualityCategory: null } } },
    });

    const user = userEvent.setup();
    render(
      <QuestionEditorRow
        surveyId="s1"
        question={{ ...EXISTING_QUESTION, serviceQualityCategory: 'waiting_time' }}
        questionNumber={1}
        onSaved={vi.fn()}
      />,
    );

    await user.selectOptions(screen.getByLabelText(/response type/i), 'short_text');
    await user.click(screen.getByRole('button', { name: /save question/i }));

    const [, payload] = updateQuestion.mock.calls[0];
    expect(payload).not.toHaveProperty('serviceQualityCategory');
  });

  it('displays a server error message on failure', async () => {
    updateQuestion.mockRejectedValueOnce({
      response: { data: { message: 'A published survey cannot be edited. Unpublish it first.' } },
    });

    const user = userEvent.setup();
    render(<QuestionEditorRow surveyId="s1" question={EXISTING_QUESTION} questionNumber={1} onSaved={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /save question/i }));

    expect(
      await screen.findByText(/a published survey cannot be edited\. unpublish it first\./i),
    ).toBeInTheDocument();
  });
});
