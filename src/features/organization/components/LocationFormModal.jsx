import { useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Textarea from '../../../components/ui/Textarea.jsx';
import Select from '../../../components/ui/Select.jsx';
import { createLocation, updateLocation } from '../api/locationsApi.js';

function buildEmptyForm(defaultDepartmentId, defaultBuildingId) {
  return {
    name: '',
    code: '',
    description: '',
    departmentId: defaultDepartmentId || '',
    buildingId: defaultBuildingId || '',
  };
}

/**
 * Handles both create (location === null) and edit. Status
 * (activate/deactivate) has its own row action + ConfirmDialog in
 * LocationsSection, mirroring DepartmentFormModal's separation.
 *
 * V2.3: a Location now also selects a Building (service window within a
 * physical campus), per docs/v2/V2_3_BUILDING_LOCATION_UI.md's Location
 * Form spec — reuses the same Select pattern as the Department field.
 */
function LocationFormModal({ open, location, departments, buildings, onClose, onSaved }) {
  const isEditMode = Boolean(location);
  const [form, setForm] = useState(() =>
    location
      ? {
          name: location.name,
          code: location.code,
          description: location.description || '',
          departmentId: location.departmentId,
          buildingId: location.buildingId,
        }
      : buildEmptyForm(departments[0]?._id, buildings[0]?._id),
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
        location
          ? {
              name: location.name,
              code: location.code,
              description: location.description || '',
              departmentId: location.departmentId,
              buildingId: location.buildingId,
            }
          : buildEmptyForm(departments[0]?._id, buildings[0]?._id),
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

    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required.';
    if (!form.code.trim()) errors.code = 'Code is required.';
    if (!form.departmentId) errors.departmentId = 'Department is required.';
    if (!form.buildingId) errors.buildingId = 'Building is required.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = isEditMode
        ? await updateLocation(location._id, form)
        : await createLocation(form);

      onSaved(response.data.data.location);
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message ||
          'Unable to save this location. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditMode ? 'Edit Location' : 'Add Location'}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="location-form" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save Location'}
          </Button>
        </>
      }
    >
      <form id="location-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
            {submitError}
          </p>
        )}

        <div>
          <label htmlFor="location-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Location Name
          </label>
          <Input
            id="location-name"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            disabled={isSubmitting}
            required
          />
          {fieldErrors.name && <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor="location-code" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Location Code
          </label>
          <Input
            id="location-code"
            value={form.code}
            onChange={(e) => handleChange('code', e.target.value)}
            disabled={isSubmitting || isEditMode}
            placeholder="e.g. REG-LOC-01"
            required
          />
          {fieldErrors.code && <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.code}</p>}
        </div>

        <div>
          <label htmlFor="location-department" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Department
          </label>
          <Select
            id="location-department"
            value={form.departmentId}
            onChange={(e) => handleChange('departmentId', e.target.value)}
            disabled={isSubmitting}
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
          {fieldErrors.departmentId && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.departmentId}</p>
          )}
        </div>

        <div>
          <label htmlFor="location-building" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Building
          </label>
          <Select
            id="location-building"
            value={form.buildingId}
            onChange={(e) => handleChange('buildingId', e.target.value)}
            disabled={isSubmitting}
            required
          >
            <option value="" disabled>
              Select a building
            </option>
            {buildings.map((building) => (
              <option key={building._id} value={building._id}>
                {building.name}
              </option>
            ))}
          </Select>
          {fieldErrors.buildingId && (
            <p className="mt-1 text-xs text-error" role="alert">{fieldErrors.buildingId}</p>
          )}
        </div>

        <div>
          <label htmlFor="location-description" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Description
          </label>
          <Textarea
            id="location-description"
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </form>
    </Modal>
  );
}

export default LocationFormModal;
