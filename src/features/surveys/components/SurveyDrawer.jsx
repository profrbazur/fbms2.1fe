import { useState } from 'react';
import Drawer from '../../../components/ui/Drawer.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Textarea from '../../../components/ui/Textarea.jsx';
import Select from '../../../components/ui/Select.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import SkeletonCard from '../../../components/common/SkeletonCard.jsx';
import { createSurvey, updateSurvey } from '../api/surveysApi.js';
import { useLocations } from '../hooks/useLocations.js';
import { useSurveyQuestions } from '../hooks/useSurveyQuestions.js';
import { ASSIGNMENT_TYPE_OPTIONS } from '../constants/index.js';
import SurveyStatusBadge from './SurveyStatusBadge.jsx';
import QuestionEditorRow from './QuestionEditorRow.jsx';
import QuestionPreviewList from './QuestionPreviewList.jsx';

function assignmentTypeOf(survey) {
  if (!survey) return 'global';
  return survey.assignmentType || 'global';
}

function buildDetailsForm(survey) {
  return {
    title: survey?.title || '',
    description: survey?.description || '',
    assignmentType: assignmentTypeOf(survey),
    departmentId: survey?.departmentId || '',
    locationId: survey?.locationId || '',
  };
}

/**
 * Combined "Survey Details + Questions" editor, designed fresh for this
 * phase since rawhtml/surveys.html's drawer bundled a full question
 * list into a single create-time payload that this API doesn't support
 * (questions can only be added to a survey that already exists — see
 * docs/API_CONTRACT.md). Creating a survey here transitions the same
 * open drawer into edit mode immediately, so the question editor
 * appears without closing and reopening.
 *
 * Publish/Unpublish/Archive live as row actions on SurveysPage instead
 * of inside this drawer, matching the established convention of
 * keeping lifecycle-state actions outside the edit form (see
 * PersonnelPage's deactivate/unlink, TabletsPage's regenerate-token).
 */
function SurveyDrawer({ open, survey, canManage, departments, onClose, onChanged }) {
  const [currentSurvey, setCurrentSurvey] = useState(survey);
  const [form, setForm] = useState(() => buildDetailsForm(survey));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);

  // "Adjusting state when a prop changes" (React docs pattern) — reset
  // everything the moment `open` flips, matching TabletFormModal/
  // PersonnelFormModal's established approach.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setCurrentSurvey(survey);
      setForm(buildDetailsForm(survey));
      setFieldErrors({});
      setSubmitError('');
      setIsAddingQuestion(false);
    }
  }

  const locationFilterDepartmentId = form.assignmentType === 'location' ? form.departmentId : undefined;
  const { locations } = useLocations(locationFilterDepartmentId);
  const { questions, isLoading: isLoadingQuestions, reload: reloadQuestions } = useSurveyQuestions(
    currentSurvey?._id,
  );

  const status = currentSurvey?.status || 'draft';
  const isNewSurvey = !currentSurvey;
  const canEditDetails = canManage && (isNewSurvey || status === 'draft');
  const canManageQuestions = canManage && !isNewSurvey && status === 'draft';

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleAssignmentTypeChange(value) {
    setForm((prev) => ({ ...prev, assignmentType: value, departmentId: '', locationId: '' }));
  }

  async function handleDetailsSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    setFieldErrors({});

    const errors = {};
    if (!form.title.trim()) errors.title = 'Title is required.';
    if (form.assignmentType === 'department' && !form.departmentId) {
      errors.departmentId = 'Department is required.';
    }
    if (form.assignmentType === 'location' && !form.locationId) {
      errors.locationId = 'Location is required.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    const payload = {
      title: form.title,
      description: form.description,
      ...(form.assignmentType === 'department' ? { departmentId: form.departmentId } : {}),
      ...(form.assignmentType === 'location' ? { locationId: form.locationId } : {}),
    };

    try {
      const response = isNewSurvey
        ? await createSurvey(payload)
        : await updateSurvey(currentSurvey._id, payload);

      setCurrentSurvey(response.data.data.survey);
      onChanged();
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message || 'Unable to save this survey. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleQuestionSaved() {
    reloadQuestions();
    setIsAddingQuestion(false);
    setCurrentSurvey((prev) => (prev ? { ...prev, questionCount: (prev.questionCount || 0) + 1 } : prev));
    onChanged();
  }

  function handleExistingQuestionSaved() {
    reloadQuestions();
    onChanged();
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isNewSurvey ? 'Create New Survey' : form.title || 'Survey'}
      description={isNewSurvey ? 'Configure survey details, then add questions.' : undefined}
      footer={<Button variant="outline" onClick={onClose}>Close</Button>}
    >
      <div className="space-y-10">
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-primary">
              <Icon name="info" />
              <h3 className="text-lg font-semibold">Survey Details</h3>
            </div>
            {currentSurvey && <SurveyStatusBadge status={status} />}
          </div>

          {!canEditDetails && currentSurvey && (
            <p className="rounded-lg bg-surface-container-high px-4 py-2 text-sm text-on-surface-variant">
              {status === 'archived'
                ? 'Archived surveys are read-only.'
                : 'This survey is published. Unpublish it from the Surveys list to make changes.'}
            </p>
          )}

          {submitError && (
            <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
              {submitError}
            </p>
          )}

          <form onSubmit={handleDetailsSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="survey-title" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Survey Title
              </label>
              <Input
                id="survey-title"
                value={form.title}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                disabled={!canEditDetails || isSubmitting}
                placeholder="e.g. Annual Student Experience Survey"
              />
              {fieldErrors.title && <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.title}</p>}
            </div>

            <div>
              <label htmlFor="survey-description" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Description
              </label>
              <Textarea
                id="survey-description"
                value={form.description}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                disabled={!canEditDetails || isSubmitting}
                placeholder="Optional"
              />
            </div>

            <fieldset disabled={!canEditDetails || isSubmitting}>
              <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Assignment
              </legend>
              <div className="flex flex-wrap gap-4">
                {ASSIGNMENT_TYPE_OPTIONS.map((option) => (
                  <label key={option.value} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="assignmentType"
                      value={option.value}
                      checked={form.assignmentType === option.value}
                      onChange={(e) => handleAssignmentTypeChange(e.target.value)}
                      className="h-4 w-4 text-primary focus:ring-primary"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>

            {(form.assignmentType === 'department' || form.assignmentType === 'location') && (
              <div>
                <label htmlFor="survey-department" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  Department
                </label>
                <Select
                  id="survey-department"
                  value={form.departmentId}
                  onChange={(e) => handleFieldChange('departmentId', e.target.value)}
                  disabled={!canEditDetails || isSubmitting}
                >
                  <option value="" disabled>
                    Select a department
                  </option>
                  {departments.map((department) => (
                    <option key={department._id} value={department._id}>
                      {department.name}
                    </option>
                  ))}
                </Select>
                {fieldErrors.departmentId && (
                  <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.departmentId}</p>
                )}
              </div>
            )}

            {form.assignmentType === 'location' && (
              <div>
                <label htmlFor="survey-location" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  Location
                </label>
                <Select
                  id="survey-location"
                  value={form.locationId}
                  onChange={(e) => handleFieldChange('locationId', e.target.value)}
                  disabled={!canEditDetails || isSubmitting || !form.departmentId}
                >
                  <option value="" disabled>
                    {form.departmentId ? 'Select a location' : 'Select a department first'}
                  </option>
                  {locations.map((location) => (
                    <option key={location._id} value={location._id}>
                      {location.name}
                    </option>
                  ))}
                </Select>
                {fieldErrors.locationId && (
                  <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.locationId}</p>
                )}
              </div>
            )}

            {canEditDetails && (
              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving…' : isNewSurvey ? 'Create Survey' : 'Save Details'}
                </Button>
              </div>
            )}
          </form>
        </section>

        {currentSurvey && (
          <section className="space-y-6 border-t border-outline-variant pt-8">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-primary">
                <Icon name="quiz" />
                <h3 className="text-lg font-semibold">
                  Questions <span className="text-on-surface-variant">({questions.length})</span>
                </h3>
              </div>
              {canManageQuestions && !isAddingQuestion && (
                <Button type="button" variant="outline" size="sm" onClick={() => setIsAddingQuestion(true)}>
                  <Icon name="add_box" /> Add Question
                </Button>
              )}
            </div>

            {isLoadingQuestions ? (
              <SkeletonCard />
            ) : canManageQuestions ? (
              <div className="space-y-4">
                {questions.map((question, index) => (
                  <QuestionEditorRow
                    key={question._id}
                    surveyId={currentSurvey._id}
                    question={question}
                    questionNumber={index + 1}
                    onSaved={handleExistingQuestionSaved}
                  />
                ))}
                {isAddingQuestion && (
                  <QuestionEditorRow
                    surveyId={currentSurvey._id}
                    question={null}
                    onSaved={handleQuestionSaved}
                    onCancel={() => setIsAddingQuestion(false)}
                  />
                )}
              </div>
            ) : (
              <QuestionPreviewList questions={questions} />
            )}
          </section>
        )}
      </div>
    </Drawer>
  );
}

export default SurveyDrawer;
