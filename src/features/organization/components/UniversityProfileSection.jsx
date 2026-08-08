import { useState } from 'react';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Textarea from '../../../components/ui/Textarea.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import SkeletonCard from '../../../components/common/SkeletonCard.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import ConfirmDialog from '../../../components/common/ConfirmDialog.jsx';
import { useOrganizationSettings } from '../hooks/useOrganizationSettings.js';
import { updateOrganizationSettings } from '../api/organizationApi.js';

const EMPTY_FORM = {
  universityName: '',
  address: '',
  contactNumber: '',
  email: '',
  contactPerson: '',
  primaryColor: '#002E1F',
  secondaryColor: '#5F5E5E',
  logoUrl: '',
};

function settingsToForm(settings) {
  return {
    universityName: settings.universityName ?? '',
    address: settings.address ?? '',
    contactNumber: settings.contactNumber ?? '',
    email: settings.email ?? '',
    contactPerson: settings.contactPerson ?? '',
    primaryColor: settings.primaryColor ?? '#002E1F',
    secondaryColor: settings.secondaryColor ?? '#5F5E5E',
    logoUrl: settings.logoUrl ?? '',
  };
}

/**
 * Super Admin gets an inline edit mode (toggle, not a separate route);
 * Department Head/Personnel only ever see the read-only view, per this
 * phase's Authorization rules.
 */
function UniversityProfileSection({ canEdit }) {
  const { settings, isLoading, error, reload, setSettings } = useOrganizationSettings();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  // "Adjusting state when a prop changes" (React docs pattern): sync the
  // form from `settings` the moment a new object arrives (initial load
  // or a successful save), during render rather than in a useEffect.
  const [prevSettings, setPrevSettings] = useState(settings);
  if (settings !== prevSettings) {
    setPrevSettings(settings);
    if (settings) {
      setForm(settingsToForm(settings));
    }
  }

  const isDirty = settings
    ? Object.entries(settingsToForm(settings)).some(([key, value]) => value !== form[key])
    : false;

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startEditing() {
    setSuccessMessage('');
    setSubmitError('');
    setFieldErrors({});
    setIsEditing(true);
  }

  function handleCancelClick() {
    if (isDirty) {
      setShowDiscardConfirm(true);
      return;
    }
    setIsEditing(false);
  }

  function confirmDiscard() {
    setForm(settingsToForm(settings));
    setShowDiscardConfirm(false);
    setIsEditing(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    setFieldErrors({});
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      const response = await updateOrganizationSettings(form);
      setSettings(response.data.data.settings);
      setIsEditing(false);
      setSuccessMessage('University profile updated successfully.');
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(
        submitException.response?.data?.message ||
          'Unable to update the university profile. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <SkeletonCard />;
  }

  if (error) {
    return (
      <ErrorState
        description="Unable to load the university profile."
        onRetry={reload}
      />
    );
  }

  return (
    <Card className="p-6">
      <SectionHeader
        title="University Profile"
        description="Institutional identity shown across the administration portal."
        actions={
          canEdit && !isEditing ? (
            <Button size="sm" onClick={startEditing}>
              Edit Profile
            </Button>
          ) : null
        }
      />

      {successMessage && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-tertiary-fixed/40 px-4 py-2 text-sm text-on-tertiary-fixed-variant"
        >
          {successMessage}
        </p>
      )}

      {isEditing ? (
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          {submitError && (
            <p role="alert" className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
              {submitError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="University Name" htmlFor="universityName" error={fieldErrors.universityName}>
              <Input
                id="universityName"
                value={form.universityName}
                onChange={(e) => handleChange('universityName', e.target.value)}
                disabled={isSubmitting}
                required
              />
            </Field>
            <Field label="Contact Person" htmlFor="contactPerson" error={fieldErrors.contactPerson}>
              <Input
                id="contactPerson"
                value={form.contactPerson}
                onChange={(e) => handleChange('contactPerson', e.target.value)}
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
                required
              />
            </Field>
            <Field label="Email" htmlFor="email" error={fieldErrors.email}>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                disabled={isSubmitting}
                required
              />
            </Field>
            <Field label="Primary Color" htmlFor="primaryColor" error={fieldErrors.primaryColor}>
              <ColorField
                id="primaryColor"
                value={form.primaryColor}
                onChange={(value) => handleChange('primaryColor', value)}
                disabled={isSubmitting}
              />
            </Field>
            <Field label="Secondary Color" htmlFor="secondaryColor" error={fieldErrors.secondaryColor}>
              <ColorField
                id="secondaryColor"
                value={form.secondaryColor}
                onChange={(value) => handleChange('secondaryColor', value)}
                disabled={isSubmitting}
              />
            </Field>
            <Field label="Address" htmlFor="address" error={fieldErrors.address} className="md:col-span-2">
              <Textarea
                id="address"
                rows={2}
                value={form.address}
                onChange={(e) => handleChange('address', e.target.value)}
                disabled={isSubmitting}
                required
              />
            </Field>
            <Field label="Logo URL" htmlFor="logoUrl" error={fieldErrors.logoUrl} className="md:col-span-2">
              <Input
                id="logoUrl"
                type="url"
                placeholder="https://example.edu/logo.png"
                value={form.logoUrl}
                onChange={(e) => handleChange('logoUrl', e.target.value)}
                disabled={isSubmitting}
              />
              {form.logoUrl && (
                <img
                  src={form.logoUrl}
                  alt="Logo preview"
                  className="mt-2 h-16 w-16 rounded-lg border border-outline-variant object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
            </Field>
          </div>

          <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
            <Button type="button" variant="outline" onClick={handleCancelClick} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        </form>
      ) : (
        <ReadOnlyProfile settings={settings} />
      )}

      <ConfirmDialog
        open={showDiscardConfirm}
        onClose={() => setShowDiscardConfirm(false)}
        onConfirm={confirmDiscard}
        title="Discard unsaved changes?"
        description="You have unsaved changes to the university profile. Discarding will revert them."
        confirmLabel="Discard"
      />
    </Card>
  );
}

function ReadOnlyProfile({ settings }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
      <ProfileField label="University Name" value={settings.universityName} />
      <ProfileField label="Contact Person" value={settings.contactPerson} />
      <ProfileField label="Contact Number" value={settings.contactNumber} />
      <ProfileField label="Email" value={settings.email} />
      <ProfileField label="Address" value={settings.address} className="md:col-span-2" />
      <div>
        <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
          Primary Color
        </dt>
        <dd className="mt-1 flex items-center gap-2 text-sm text-on-surface">
          <span
            className="h-4 w-4 rounded-full border border-outline-variant"
            style={{ backgroundColor: settings.primaryColor }}
          />
          {settings.primaryColor}
        </dd>
      </div>
      <div>
        <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
          Secondary Color
        </dt>
        <dd className="mt-1 flex items-center gap-2 text-sm text-on-surface">
          <span
            className="h-4 w-4 rounded-full border border-outline-variant"
            style={{ backgroundColor: settings.secondaryColor }}
          />
          {settings.secondaryColor}
        </dd>
      </div>
      {settings.logoUrl && (
        <div className="md:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Logo
          </dt>
          <dd className="mt-1">
            <img
              src={settings.logoUrl}
              alt={`${settings.universityName} logo`}
              className="h-16 w-16 rounded-lg border border-outline-variant object-contain"
            />
          </dd>
        </div>
      )}
    </dl>
  );
}

function ProfileField({ label, value, className = '' }) {
  return (
    <div className={className}>
      <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-on-surface">{value}</dd>
    </div>
  );
}

function Field({ label, htmlFor, error, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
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

function ColorField({ id, value, onChange, disabled }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label={`${id} picker`}
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="h-9 w-9 shrink-0 cursor-pointer rounded border border-outline-variant bg-transparent p-0.5 disabled:cursor-not-allowed"
      />
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="#002E1F"
        required
      />
    </div>
  );
}

export default UniversityProfileSection;
