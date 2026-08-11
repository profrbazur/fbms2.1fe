import { useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Textarea from '../../../components/ui/Textarea.jsx';
import { createDepartment, updateDepartment } from '../api/departmentsApi.js';

const EMPTY_FORM = { name: '', code: '', description: '', satisfactionTarget: '' };

// V2.8 — satisfactionTarget is an optional per-department override of
// OrganizationSettings.defaultSatisfactionTarget; '' in the form means
// "no override" (sent to the API as null), never a forced 0.
function departmentToForm(department) {
  return {
    name: department.name,
    code: department.code,
    description: department.description || '',
    satisfactionTarget: department.satisfactionTarget ?? '',
  };
}

/**
 * Handles both create (department === null) and edit. Status
 * (activate/deactivate) is deliberately not editable here — it has its
 * own row action + ConfirmDialog in DepartmentsSection so a destructive
 * status change always requires explicit confirmation, per this
 * phase's Departments requirements.
 */
function DepartmentFormModal({ open, department, onClose, onSaved }) {
  const isEditMode = Boolean(department);
  const [form, setForm] = useState(() => (department ? departmentToForm(department) : EMPTY_FORM));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // "Adjusting state when a prop changes" (React docs pattern): reset
  // the form the moment `open` flips, during render rather than in a
  // useEffect, so opening the modal never shows a stale previous form.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setForm(department ? departmentToForm(department) : EMPTY_FORM);
      setFieldErrors({});
      setSubmitError('');
    }
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    setFieldErrors({});

    if (!form.name.trim() || !form.code.trim()) {
      setFieldErrors({
        ...(form.name.trim() ? {} : { name: 'Name is required.' }),
        ...(form.code.trim() ? {} : { code: 'Code is required.' }),
      });
      return;
    }

    setIsSubmitting(true);

    const payload = {
      ...form,
      satisfactionTarget: form.satisfactionTarget === '' ? null : Number(form.satisfactionTarget),
    };

    try {
      const response = isEditMode
        ? await updateDepartment(department._id, payload)
        : await createDepartment(payload);

      onSaved(response.data.data.department);
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message ||
          'Unable to save this department. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditMode ? 'Edit Department' : 'Add Department'}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="department-form" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save Department'}
          </Button>
        </>
      }
    >
      <form id="department-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
            {submitError}
          </p>
        )}

        <div>
          <label htmlFor="department-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Office / Department Name
          </label>
          <Input
            id="department-name"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            disabled={isSubmitting}
            required
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="department-code" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Office Code
          </label>
          <Input
            id="department-code"
            value={form.code}
            onChange={(e) => handleChange('code', e.target.value)}
            disabled={isSubmitting || isEditMode}
            placeholder="e.g. CCS"
            required
          />
          {fieldErrors.code && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.code}</p>
          )}
        </div>

        <div>
          <label htmlFor="department-description" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Description
          </label>
          <Textarea
            id="department-description"
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            disabled={isSubmitting}
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.description}</p>
          )}
        </div>

        <div>
          <label htmlFor="department-satisfaction-target" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Satisfaction Target Override
          </label>
          <Input
            id="department-satisfaction-target"
            type="number"
            min={1}
            max={5}
            step={0.1}
            value={form.satisfactionTarget}
            onChange={(e) => handleChange('satisfactionTarget', e.target.value)}
            disabled={isSubmitting}
            placeholder="Uses organization default"
          />
          <p className="mt-1 text-xs text-on-surface-variant">Leave blank to use the organization-wide default (V2.8).</p>
          {fieldErrors.satisfactionTarget && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.satisfactionTarget}</p>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default DepartmentFormModal;
