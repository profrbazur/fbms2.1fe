import { useState } from 'react';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Button from '../../../components/ui/Button.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import { createSurveyQuestion, updateQuestion } from '../api/surveysApi.js';
import { QUESTION_TYPE_OPTIONS, MIN_MULTIPLE_CHOICE_OPTIONS, SERVICE_QUALITY_CATEGORY_OPTIONS } from '../constants/index.js';
import QuestionOptionsEditor from './QuestionOptionsEditor.jsx';

function buildForm(question) {
  return {
    questionText: question?.questionText || '',
    questionType: question?.questionType || 'rating',
    required: question?.required || false,
    order: question?.order ?? '',
    options: question?.options?.length ? question.options : ['', ''],
    // V2.5 — only ever meaningful when questionType is rating; the
    // backend rejects it otherwise (see handleTypeChange below, which
    // clears it the same way it already resets options).
    serviceQualityCategory: question?.serviceQualityCategory || '',
  };
}

/**
 * Handles both "add a new question" (question === null, no order field
 * shown — the backend auto-appends it) and "edit an existing question"
 * (order is editable, powering manual reordering). Each save is its own
 * immediate API call — there is no bulk/deferred submit, since
 * POST /surveys/:id/questions requires the parent survey to already
 * exist (see docs/DECISIONS.md).
 */
function QuestionEditorRow({ surveyId, question, questionNumber, onSaved, onCancel }) {
  const isEditMode = Boolean(question);
  const [form, setForm] = useState(() => buildForm(question));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleTypeChange(value) {
    setForm((prev) => ({
      ...prev,
      questionType: value,
      options: value === 'multiple_choice' && prev.options.length >= MIN_MULTIPLE_CHOICE_OPTIONS
        ? prev.options
        : ['', ''],
      // V2.5 — a category only makes sense on a rating question; clear
      // it the moment the type changes away, mirroring the options
      // reset above (the backend would reject it anyway, but this keeps
      // the form from silently holding a stale, now-invalid value).
      serviceQualityCategory: value === 'rating' ? prev.serviceQualityCategory : '',
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    setFieldErrors({});

    const errors = {};
    if (!form.questionText.trim()) errors.questionText = 'Question text is required.';
    if (form.questionType === 'multiple_choice') {
      const trimmed = form.options.map((o) => o.trim());
      if (trimmed.filter(Boolean).length < MIN_MULTIPLE_CHOICE_OPTIONS || trimmed.some((o) => !o)) {
        errors.options = `At least ${MIN_MULTIPLE_CHOICE_OPTIONS} non-empty options are required.`;
      } else if (new Set(trimmed.map((o) => o.toLowerCase())).size !== trimmed.length) {
        errors.options = 'Options must be unique.';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    const payload = {
      questionText: form.questionText,
      questionType: form.questionType,
      required: form.required,
      ...(form.questionType === 'multiple_choice' ? { options: form.options.map((o) => o.trim()) } : {}),
      ...(isEditMode && form.order !== '' ? { order: Number(form.order) } : {}),
      ...(form.questionType === 'rating' ? { serviceQualityCategory: form.serviceQualityCategory || null } : {}),
    };

    try {
      const response = isEditMode
        ? await updateQuestion(question._id, payload)
        : await createSurveyQuestion(surveyId, payload);

      onSaved(response.data.data.question);
      if (!isEditMode) {
        setForm(buildForm(null));
      }
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message || 'Unable to save this question. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-low p-5"
      noValidate
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <label
            htmlFor={`question-text-${question?._id || 'new'}`}
            className="block text-xs font-semibold uppercase tracking-wide text-on-surface-variant"
          >
            {isEditMode ? `Question ${questionNumber} Text` : 'New Question Text'}
          </label>
          <Input
            id={`question-text-${question?._id || 'new'}`}
            value={form.questionText}
            onChange={(e) => handleChange('questionText', e.target.value)}
            disabled={isSubmitting}
            placeholder="Enter question text..."
          />
          {fieldErrors.questionText && (
            <p className="text-xs text-error" role="alert">
              {fieldErrors.questionText}
            </p>
          )}
        </div>
        {!isEditMode && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Discard new question"
            className="mt-6 rounded-lg p-1.5 text-error hover:bg-error-container/30"
          >
            <Icon name="delete" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[200px] flex-1 space-y-2">
          <label
            htmlFor={`question-type-${question?._id || 'new'}`}
            className="block text-xs font-semibold uppercase tracking-wide text-on-surface-variant"
          >
            Response Type
          </label>
          <Select
            id={`question-type-${question?._id || 'new'}`}
            value={form.questionType}
            onChange={(e) => handleTypeChange(e.target.value)}
            disabled={isSubmitting}
          >
            {QUESTION_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        {form.questionType === 'rating' && (
          <div className="min-w-[220px] flex-1 space-y-2">
            <label
              htmlFor={`question-category-${question?._id || 'new'}`}
              className="block text-xs font-semibold uppercase tracking-wide text-on-surface-variant"
            >
              Service Quality Category
            </label>
            <Select
              id={`question-category-${question?._id || 'new'}`}
              value={form.serviceQualityCategory}
              onChange={(e) => handleChange('serviceQualityCategory', e.target.value)}
              disabled={isSubmitting}
            >
              {SERVICE_QUALITY_CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        )}

        {isEditMode && (
          <div className="w-28 space-y-2">
            <label
              htmlFor={`question-order-${question._id}`}
              className="block text-xs font-semibold uppercase tracking-wide text-on-surface-variant"
            >
              Order
            </label>
            <Input
              id={`question-order-${question._id}`}
              type="number"
              min="1"
              value={form.order}
              onChange={(e) => handleChange('order', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        )}

        <label className="flex cursor-pointer items-center gap-2 pb-2">
          <input
            type="checkbox"
            checked={form.required}
            onChange={(e) => handleChange('required', e.target.checked)}
            disabled={isSubmitting}
            className="h-4 w-4 rounded text-primary focus:ring-primary"
          />
          <span className="text-sm font-medium text-on-surface">Required</span>
        </label>
      </div>

      {form.questionType === 'multiple_choice' && (
        <QuestionOptionsEditor
          options={form.options}
          onChange={(options) => handleChange('options', options)}
          disabled={isSubmitting}
        />
      )}
      {fieldErrors.options && (
        <p className="text-xs text-error" role="alert">
          {fieldErrors.options}
        </p>
      )}

      {submitError && (
        <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
          {submitError}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : isEditMode ? 'Save Question' : 'Add Question'}
        </Button>
      </div>
    </form>
  );
}

export default QuestionEditorRow;
