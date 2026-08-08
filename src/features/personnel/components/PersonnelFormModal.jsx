import { useMemo, useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import { createPersonnel, updatePersonnel } from '../api/personnelApi.js';
import { useLinkableUsers } from '../hooks/useLinkableUsers.js';

function buildEmptyForm(defaultDepartmentId) {
  return {
    employeeNumber: '',
    firstName: '',
    middleName: '',
    lastName: '',
    suffix: '',
    email: '',
    contactNumber: '',
    position: '',
    departmentId: defaultDepartmentId || '',
    userId: '',
  };
}

function personnelToForm(personnel) {
  return {
    employeeNumber: personnel.employeeNumber,
    firstName: personnel.firstName,
    middleName: personnel.middleName || '',
    lastName: personnel.lastName,
    suffix: personnel.suffix || '',
    email: personnel.email,
    contactNumber: personnel.contactNumber || '',
    position: personnel.position,
    departmentId: personnel.departmentId,
    userId: personnel.userId || '',
  };
}

/**
 * Handles both create (personnel === null) and edit. Deliberately has
 * no password/confirm-password/role/permission fields — see ADR-021
 * and this phase's permanent Personnel-vs-User scope decision.
 * Activation/deactivation has its own row action + ConfirmDialog in
 * PersonnelPage, mirroring the Organization module's pattern.
 */
function PersonnelFormModal({ open, personnel, departments, onClose, onSaved }) {
  const isEditMode = Boolean(personnel);
  const [form, setForm] = useState(() =>
    personnel ? personnelToForm(personnel) : buildEmptyForm(departments[0]?._id),
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { users: linkableUsers, isLoading: isLoadingUsers } = useLinkableUsers(open);

  // "Adjusting state when a prop changes" (React docs pattern): reset
  // the form the moment `open` flips, during render rather than in a
  // useEffect, so opening the modal never shows a stale previous form.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setForm(personnel ? personnelToForm(personnel) : buildEmptyForm(departments[0]?._id));
      setFieldErrors({});
      setSubmitError('');
    }
  }

  const eligibleUsers = useMemo(
    () =>
      linkableUsers.filter(
        (user) =>
          (!user.isLinked || user.id === form.userId) &&
          user.isActive &&
          (user.role === 'super_admin' || user.departmentId === form.departmentId),
      ),
    [linkableUsers, form.departmentId, form.userId],
  );

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    setFieldErrors({});

    const errors = {};
    if (!form.employeeNumber.trim()) errors.employeeNumber = 'Employee number is required.';
    if (!form.firstName.trim()) errors.firstName = 'First name is required.';
    if (!form.lastName.trim()) errors.lastName = 'Last name is required.';
    if (!form.email.trim()) errors.email = 'Email is required.';
    if (!form.position.trim()) errors.position = 'Position is required.';
    if (!form.departmentId) errors.departmentId = 'Department is required.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    const payload = {
      firstName: form.firstName,
      middleName: form.middleName,
      lastName: form.lastName,
      suffix: form.suffix,
      email: form.email,
      contactNumber: form.contactNumber,
      position: form.position,
      departmentId: form.departmentId,
      userId: form.userId || null,
      ...(isEditMode ? {} : { employeeNumber: form.employeeNumber }),
    };

    try {
      const response = isEditMode
        ? await updatePersonnel(personnel._id, payload)
        : await createPersonnel(payload);

      onSaved(response.data.data.personnel);
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message ||
          'Unable to save this personnel record. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditMode ? 'Edit Personnel' : 'Add Personnel'}
      className="max-w-2xl"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="personnel-form" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save Personnel'}
          </Button>
        </>
      }
    >
      <form id="personnel-form" className="space-y-5" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
            {submitError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Employee Number" htmlFor="employeeNumber" error={fieldErrors.employeeNumber}>
            <Input
              id="employeeNumber"
              value={form.employeeNumber}
              onChange={(e) => handleChange('employeeNumber', e.target.value)}
              disabled={isSubmitting || isEditMode}
              placeholder="e.g. REG-0005"
              required
            />
          </Field>
          <Field label="Position" htmlFor="position" error={fieldErrors.position}>
            <Input
              id="position"
              value={form.position}
              onChange={(e) => handleChange('position', e.target.value)}
              disabled={isSubmitting}
              required
            />
          </Field>
          <Field label="Last Name" htmlFor="lastName" error={fieldErrors.lastName}>
            <Input
              id="lastName"
              value={form.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              disabled={isSubmitting}
              required
            />
          </Field>
          <Field label="First Name" htmlFor="firstName" error={fieldErrors.firstName}>
            <Input
              id="firstName"
              value={form.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              disabled={isSubmitting}
              required
            />
          </Field>
          <Field label="Middle Name" htmlFor="middleName" error={fieldErrors.middleName}>
            <Input
              id="middleName"
              value={form.middleName}
              onChange={(e) => handleChange('middleName', e.target.value)}
              disabled={isSubmitting}
            />
          </Field>
          <Field label="Suffix" htmlFor="suffix" error={fieldErrors.suffix}>
            <Input
              id="suffix"
              value={form.suffix}
              onChange={(e) => handleChange('suffix', e.target.value)}
              disabled={isSubmitting}
              placeholder="e.g. Jr., III"
            />
          </Field>
          <Field label="Email" htmlFor="personnel-email" error={fieldErrors.email}>
            <Input
              id="personnel-email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              disabled={isSubmitting}
              required
            />
          </Field>
          <Field label="Contact Number" htmlFor="contactNumber" error={fieldErrors.contactNumber}>
            <Input
              id="contactNumber"
              value={form.contactNumber}
              onChange={(e) => handleChange('contactNumber', e.target.value)}
              disabled={isSubmitting}
              placeholder="e.g. +63 917 000 0000"
            />
          </Field>
          <Field label="Department" htmlFor="personnel-department" error={fieldErrors.departmentId}>
            <Select
              id="personnel-department"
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
          </Field>
          <Field label="Linked Account (optional)" htmlFor="personnel-user" error={fieldErrors.userId}>
            <Select
              id="personnel-user"
              value={form.userId}
              onChange={(e) => handleChange('userId', e.target.value)}
              disabled={isSubmitting || isLoadingUsers}
            >
              <option value="">No linked account</option>
              {eligibleUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.displayName} ({user.email}) — {user.role}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <p className="text-xs text-on-surface-variant">
          Linking is optional and only connects this record to an existing login account for
          reference — it does not create, edit, or remove any login credentials. Only active,
          not-already-linked accounts in the same department (or the Super Admin account) are
          eligible.
        </p>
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

export default PersonnelFormModal;
