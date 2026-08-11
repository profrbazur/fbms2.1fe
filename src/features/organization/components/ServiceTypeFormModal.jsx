import { useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Textarea from '../../../components/ui/Textarea.jsx';
import Select from '../../../components/ui/Select.jsx';
import { createServiceType, updateServiceType } from '../api/serviceTypesApi.js';

function buildEmptyForm(defaultDepartmentId) {
  return {
    name: '',
    code: '',
    description: '',
    departmentId: defaultDepartmentId || '',
    sortOrder: 0,
  };
}

function formFromServiceType(serviceType) {
  return {
    name: serviceType.name,
    code: serviceType.code,
    description: serviceType.description || '',
    departmentId: serviceType.departmentId,
    sortOrder: serviceType.sortOrder ?? 0,
  };
}

/**
 * Handles both create (serviceType === null) and edit — mirrors
 * LocationFormModal.jsx's structure. Unlike Location, there is no
 * Building selector (a Service Type is Department-owned only, per
 * docs/v2/V2_6_SERVICE_TYPES.md), and departmentId is locked (disabled)
 * once editing an existing record — the backend rejects any attempt to
 * change it (serviceTypeService.updateServiceType's own immutability
 * comment), so the form never even offers it as an editable field in
 * edit mode.
 */
function ServiceTypeFormModal({ open, serviceType, departments, onClose, onSaved }) {
  const isEditMode = Boolean(serviceType);
  const [form, setForm] = useState(() =>
    serviceType ? formFromServiceType(serviceType) : buildEmptyForm(departments[0]?._id),
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setForm(serviceType ? formFromServiceType(serviceType) : buildEmptyForm(departments[0]?._id));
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

    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required.';
    if (!form.code.trim()) errors.code = 'Code is required.';
    if (!isEditMode && !form.departmentId) errors.departmentId = 'Department is required.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = isEditMode
        ? {
            name: form.name,
            code: form.code,
            description: form.description,
            sortOrder: Number(form.sortOrder) || 0,
          }
        : { ...form, sortOrder: Number(form.sortOrder) || 0 };

      const response = isEditMode
        ? await updateServiceType(serviceType._id, payload)
        : await createServiceType(payload);

      onSaved(response.data.data.serviceType);
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message ||
          'Unable to save this service type. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditMode ? 'Edit Service Type' : 'Add Service Type'}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="service-type-form" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save Service Type'}
          </Button>
        </>
      }
    >
      <form id="service-type-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
            {submitError}
          </p>
        )}

        <div>
          <label htmlFor="service-type-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Service Type Name
          </label>
          <Input
            id="service-type-name"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            disabled={isSubmitting}
            required
          />
          {fieldErrors.name && <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor="service-type-code" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Code
          </label>
          <Input
            id="service-type-code"
            value={form.code}
            onChange={(e) => handleChange('code', e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. REG-SVC-01"
            required
          />
          {fieldErrors.code && <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.code}</p>}
          <p className="mt-1 text-xs text-on-surface-variant">Unique within the selected department only.</p>
        </div>

        <div>
          <label htmlFor="service-type-department" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Department
          </label>
          <Select
            id="service-type-department"
            value={form.departmentId}
            onChange={(e) => handleChange('departmentId', e.target.value)}
            disabled={isSubmitting || isEditMode}
            required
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
          {isEditMode && (
            <p className="mt-1 text-xs text-on-surface-variant">Department cannot be changed after creation.</p>
          )}
          {fieldErrors.departmentId && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.departmentId}</p>
          )}
        </div>

        <div>
          <label htmlFor="service-type-sort-order" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Sort Order
          </label>
          <Input
            id="service-type-sort-order"
            type="number"
            value={form.sortOrder}
            onChange={(e) => handleChange('sortOrder', e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label htmlFor="service-type-description" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Description
          </label>
          <Textarea
            id="service-type-description"
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </form>
    </Modal>
  );
}

export default ServiceTypeFormModal;
