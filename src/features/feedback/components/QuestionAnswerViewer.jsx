import Icon from '../../../components/ui/Icon.jsx';
import Badge from '../../../components/ui/Badge.jsx';

/**
 * Renders one feedback session's answers, formatted per questionType —
 * the read-only counterpart to Surveys' QuestionEditorRow. `answer.
 * questionId` is the populated Question (questionText/order/options),
 * `answer.questionType` is the snapshot taken at submission time (see
 * docs/DATA_MODEL.md's FeedbackAnswer field notes); both are used, since
 * only the type is guaranteed frozen in history.
 */
function RatingAnswer({ value }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, index) => (
        <Icon
          key={index}
          name="star"
          className={index < value ? 'text-tertiary-container' : 'text-outline-variant'}
          style={{ fontVariationSettings: index < value ? '"FILL" 1' : '"FILL" 0' }}
        />
      ))}
      <span className="ml-2 text-sm font-semibold text-on-surface">{value.toFixed(1)}</span>
    </div>
  );
}

function AnswerValue({ questionType, answer, options }) {
  if (questionType === 'rating') {
    return <RatingAnswer value={answer} />;
  }

  if (questionType === 'yes_no') {
    return <Badge variant={answer ? 'success' : 'danger'}>{answer ? 'Yes' : 'No'}</Badge>;
  }

  if (questionType === 'multiple_choice') {
    return (
      <span className="inline-flex w-fit items-center rounded-full bg-primary-fixed/40 px-3 py-1 text-xs font-semibold text-on-primary-fixed-variant">
        {answer}
        {Array.isArray(options) && options.length > 0 && (
          <span className="sr-only"> (one of: {options.join(', ')})</span>
        )}
      </span>
    );
  }

  // short_text / long_text
  if (!answer) {
    return <p className="text-sm italic text-on-surface-variant">No comment provided.</p>;
  }

  return <p className="whitespace-pre-wrap text-sm text-on-surface">{answer}</p>;
}

function QuestionAnswerViewer({ answers }) {
  if (answers.length === 0) {
    return <p className="text-sm text-on-surface-variant">This session has no recorded answers.</p>;
  }

  return (
    <ol className="space-y-4">
      {answers.map((answer, index) => (
        <li
          key={answer._id}
          className="rounded-lg border border-outline-variant bg-surface-container-lowest p-4"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Question {answer.questionId?.order ?? index + 1}
          </p>
          <p className="mb-3 text-sm font-semibold text-on-surface">
            {answer.questionId?.questionText ?? 'Question no longer available'}
          </p>
          <AnswerValue
            questionType={answer.questionType}
            answer={answer.answer}
            options={answer.questionId?.options}
          />
        </li>
      ))}
    </ol>
  );
}

export default QuestionAnswerViewer;
