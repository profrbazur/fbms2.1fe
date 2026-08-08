import { useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Textarea from '../../../components/ui/Textarea.jsx';
import { createTablet, updateTablet } from '../api/tabletsApi.js';
import { useLocations } from '../hooks/useLocations.js';

function buildEmptyForm(defaultDepartmentId) {
  return {
    deviceName: '',
    deviceCode: '',
    departmentId: defaultDepartmentId || '',
    locationId: '',
    serialNumber: '',
    appVersion: '',
    androidVersion: '',
    notes: '',
  };
}

function tabletToForm(tablet) {
  return {
    deviceName: tablet.deviceName,
    deviceCode: tablet.deviceCode,
    departmentId: tablet.departmentId,
    locationId: tablet.locationId,
    serialNumber: tablet.serialNumber || '',
    appVersion: tablet.appVersion || '',
    androidVersion: tablet.androidVersion || '',
    notes: tablet.notes || '',
  };
}

/**
 * Handles both create (tablet === null) and edit. rawhtml/tablets.html
 * has no "Register Tablet" form at all (see docs/SCREEN_INVENTORY.md
 * #8) — this dialog was designed fresh for this phase, following the
 * same modal/field/Field-error pattern established by
 * PersonnelFormModal/LocationFormModal rather than inventing a new
 * visual language. departmentId is a client-side-only convenience field
 * used to filter the Location select; only locationId is ever sent to
 * the API — the backend derives departmentId from the chosen location
 * (see docs/DATA_MODEL.md's Tablet field notes). Activation-token
 * display/copy/regenerate has its own row actions in TabletsPage,
 * mirroring how Personnel keeps activate/deactivate outside its form
 * modal.
 */
function TabletFormModal({ open, tablet, departments, onClose, onSaved }) {
  const isEditMode = Boolean(tablet);
  const [form, setForm] = useState(() =>
    tablet ? tabletToForm(tablet) : buildEmptyForm(departments[0]?._id),
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { locations, isLoading: isLoadingLocations } = useLocations(form.departmentId);

  // "Adjusting state when a prop changes" (React docs pattern): reset
  // the form the moment `open` flips, during render rather than in a
  // useEffect, so opening the modal never shows a stale previous form —
  // same pattern as PersonnelFormModal/LocationFormModal.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setForm(tablet ? tabletToForm(tablet) : buildEmptyForm(departments[0]?._id));
      setFieldErrors({});
      setSubmitError('');
    }
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleDepartmentChange(value) {
    setForm((prev) => ({ ...prev, departmentId: value, locationId: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    setFieldErrors({});

    const errors = {};
    if (!form.deviceName.trim()) errors.deviceName = 'Device name is required.';
    if (!form.deviceCode.trim()) errors.deviceCode = 'Device code is required.';
    if (!form.departmentId) errors.departmentId = 'Department is required.';
    if (!form.locationId) errors.locationId = 'Location is required.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    const payload = {
      deviceName: form.deviceName,
      locationId: form.locationId,
      serialNumber: form.serialNumber,
      appVersion: form.appVersion,
      androidVersion: form.androidVersion,
      notes: form.notes,
      ...(isEditMode ? {} : { deviceCode: form.deviceCode }),
    };

    try {
      const response = isEditMode
        ? await updateTablet(tablet._id, payload)
        : await createTablet(payload);

      onSaved(response.data.data.tablet);
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message || 'Unable to save this tablet. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditMode ? 'Edit Tablet' : 'Register Tablet'}
      className="max-w-2xl"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="tablet-form" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save Tablet'}
          </Button>
        </>
      }
    >
      <form id="tablet-form" className="space-y-5" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
            {submitError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Device Name" htmlFor="deviceName" error={fieldErrors.deviceName}>
            <Input
              id="deviceName"
              value={form.deviceName}
              onChange={(e) => handleChange('deviceName', e.target.value)}
              disabled={isSubmitting}
              placeholder="e.g. Registrar Front Kiosk"
              required
            />
          </Field>
          <Field label="Device Code" htmlFor="deviceCode" error={fieldErrors.deviceCode}>
            <Input
              id="deviceCode"
              value={form.deviceCode}
              onChange={(e) => handleChange('deviceCode', e.target.value)}
              disabled={isSubmitting || isEditMode}
              placeholder="e.g. REG-TAB-01"
              required
            />
          </Field>
          <Field label="Department" htmlFor="tablet-department" error={fieldErrors.departmentId}>
            <Select
              id="tablet-department"
              value={form.departmentId}
              onChange={(e) => handleDepartmentChange(e.target.value)}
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
          </Field>
          <Field label="Assigned Location" htmlFor="tablet-location" error={fieldErrors.locationId}>
            <Select
              id="tablet-location"
              value={form.locationId}
              onChange={(e) => handleChange('locationId', e.target.value)}
              disabled={isSubmitting || !form.departmentId || isLoadingLocations}
              required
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
          </Field>
          <Field label="Serial Number" htmlFor="serialNumber" error={fieldErrors.serialNumber}>
            <Input
              id="serialNumber"
              value={form.serialNumber}
              onChange={(e) => handleChange('serialNumber', e.target.value)}
              disabled={isSubmitting}
              placeholder="Optional"
            />
          </Field>
          <Field label="App Version" htmlFor="appVersion" error={fieldErrors.appVersion}>
            <Input
              id="appVersion"
              value={form.appVersion}
              onChange={(e) => handleChange('appVersion', e.target.value)}
              disabled={isSubmitting}
              placeholder="Optional"
            />
          </Field>
          <Field label="Android Version" htmlFor="androidVersion" error={fieldErrors.androidVersion}>
            <Input
              id="androidVersion"
              value={form.androidVersion}
              onChange={(e) => handleChange('androidVersion', e.target.value)}
              disabled={isSubmitting}
              placeholder="Optional"
            />
          </Field>
        </div>

        <Field label="Notes" htmlFor="notes" error={fieldErrors.notes}>
          <Textarea
            id="notes"
            value={form.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            disabled={isSubmitting}
            placeholder="Optional"
          />
        </Field>

        {!isEditMode && (
          <p className="text-xs text-on-surface-variant">
            A unique activation token is generated automatically once this tablet is saved. You
            can copy it from the Tablets list or regenerate it at any time.
          </p>
        )}
      </form>
    </Modal>
  );
}

function Field({ label, htmlFor, error, children }) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default TabletFormModal;
