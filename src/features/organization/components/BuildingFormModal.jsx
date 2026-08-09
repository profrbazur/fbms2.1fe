import { useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Textarea from '../../../components/ui/Textarea.jsx';
import { createBuilding, updateBuilding } from '../api/buildingsApi.js';

const EMPTY_FORM = { name: '', code: '', description: '' };

/**
 * Handles both create (building === null) and edit. Status
 * (activate/deactivate) is deliberately not editable here — it has its
 * own row action + ConfirmDialog in BuildingsSection so a destructive
 * status change always requires explicit confirmation, mirroring
 * DepartmentFormModal's exact same separation.
 */
function BuildingFormModal({ open, building, onClose, onSaved }) {
  const isEditMode = Boolean(building);
  const [form, setForm] = useState(() =>
    building
      ? { name: building.name, code: building.code, description: building.description || '' }
      : EMPTY_FORM,
  );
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
      setForm(
        building
          ? { name: building.name, code: building.code, description: building.description || '' }
          : EMPTY_FORM,
      );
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

    try {
      const response = isEditMode
        ? await updateBuilding(building._id, form)
        : await createBuilding(form);

      onSaved(response.data.data.building);
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message ||
          'Unable to save this building. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditMode ? 'Edit Building' : 'Add Building'}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="building-form" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save Building'}
          </Button>
        </>
      }
    >
      <form id="building-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
            {submitError}
          </p>
        )}

        <div>
          <label htmlFor="building-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Building Name
          </label>
          <Input
            id="building-name"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. Taft Campus"
            required
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="building-code" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Building Code
          </label>
          <Input
            id="building-code"
            value={form.code}
            onChange={(e) => handleChange('code', e.target.value)}
            disabled={isSubmitting || isEditMode}
            placeholder="e.g. TAFT"
            required
          />
          {fieldErrors.code && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.code}</p>
          )}
        </div>

        <div>
          <label htmlFor="building-description" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Description
          </label>
          <Textarea
            id="building-description"
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            disabled={isSubmitting}
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.description}</p>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default BuildingFormModal;
