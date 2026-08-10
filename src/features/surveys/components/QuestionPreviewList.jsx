import Badge from '../../../components/ui/Badge.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { QUESTION_TYPE_LABELS, SERVICE_QUALITY_CATEGORY_LABELS } from '../constants/index.js';

/**
 * Read-only rendering of a survey's questions — used for Department
 * Head/Personnel (view-only per this phase's Authorization section)
 * and for published/archived surveys where the Question Editor is
 * disabled. Satisfies this phase's "Question Preview" requirement.
 */
function QuestionPreviewList({ questions }) {
  if (questions.length === 0) {
    return <EmptyState icon="quiz" title="No questions yet" description="This survey has no questions." />;
  }

  return (
    <ol className="space-y-3">
      {questions.map((question, index) => (
        <li
          key={question._id}
          className="rounded-xl border border-outline-variant bg-surface-container-low p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-medium text-on-surface">
              {index + 1}. {question.questionText}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              {question.serviceQualityCategory && (
                <Badge variant="info">{SERVICE_QUALITY_CATEGORY_LABELS[question.serviceQualityCategory]}</Badge>
              )}
              {question.required && <Badge variant="warning">Required</Badge>}
            </div>
          </div>
          <p className="mt-1 text-xs uppercase tracking-wide text-on-surface-variant">
            {QUESTION_TYPE_LABELS[question.questionType] || question.questionType}
          </p>
          {question.questionType === 'multiple_choice' && (
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-on-surface-variant">
              {question.options.map((option) => (
                <li key={option}>{option}</li>
              ))}
            </ul>
          )}
          {question.questionType === 'rating' && (
            <p className="mt-2 text-sm text-on-surface-variant">Scale: 1 - 5</p>
          )}
        </li>
      ))}
    </ol>
  );
}

export default QuestionPreviewList;
