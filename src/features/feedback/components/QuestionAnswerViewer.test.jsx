import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import QuestionAnswerViewer from './QuestionAnswerViewer.jsx';

describe('QuestionAnswerViewer', () => {
  it('renders a rating answer as a numeric score', () => {
    render(
      <QuestionAnswerViewer
        answers={[
          {
            _id: 'a1',
            questionId: { _id: 'q1', questionText: 'Rate your experience', order: 1, options: [] },
            questionType: 'rating',
            answer: 4,
          },
        ]}
      />,
    );

    expect(screen.getByText('Rate your experience')).toBeInTheDocument();
    expect(screen.getByText('4.0')).toBeInTheDocument();
  });

  it('renders a yes_no answer as Yes/No', () => {
    render(
      <QuestionAnswerViewer
        answers={[
          {
            _id: 'a1',
            questionId: { _id: 'q1', questionText: 'Would you recommend us?', order: 1, options: [] },
            questionType: 'yes_no',
            answer: false,
          },
        ]}
      />,
    );

    expect(screen.getByText('No')).toBeInTheDocument();
  });

  it('renders a multiple_choice answer as the selected option', () => {
    render(
      <QuestionAnswerViewer
        answers={[
          {
            _id: 'a1',
            questionId: {
              _id: 'q1',
              questionText: 'Which service did you avail?',
              order: 1,
              options: ['Enrollment', 'Document Request'],
            },
            questionType: 'multiple_choice',
            answer: 'Enrollment',
          },
        ]}
      />,
    );

    expect(screen.getByText('Enrollment')).toBeInTheDocument();
  });

  it('renders long_text/short_text answers as plain text', () => {
    render(
      <QuestionAnswerViewer
        answers={[
          {
            _id: 'a1',
            questionId: { _id: 'q1', questionText: 'Any comments?', order: 1, options: [] },
            questionType: 'long_text',
            answer: 'Great service overall.',
          },
        ]}
      />,
    );

    expect(screen.getByText('Great service overall.')).toBeInTheDocument();
  });

  it('renders a placeholder for an empty optional text answer', () => {
    render(
      <QuestionAnswerViewer
        answers={[
          {
            _id: 'a1',
            questionId: { _id: 'q1', questionText: 'Any comments?', order: 1, options: [] },
            questionType: 'long_text',
            answer: '',
          },
        ]}
      />,
    );

    expect(screen.getByText(/no comment provided/i)).toBeInTheDocument();
  });

  it('renders an empty state when there are no answers', () => {
    render(<QuestionAnswerViewer answers={[]} />);

    expect(screen.getByText(/no recorded answers/i)).toBeInTheDocument();
  });
});
