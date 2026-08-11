import { useState } from 'react';
import PageTitle from '../../../components/common/PageTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Tabs from '../../../components/ui/Tabs.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import SkeletonCard from '../../../components/common/SkeletonCard.jsx';
import ConfirmDialog from '../../../components/common/ConfirmDialog.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import { useSettings } from '../hooks/useSettings.js';
import { useUnsavedChangesWarning } from '../hooks/useUnsavedChangesWarning.js';
import { updateSettings, uploadLogo } from '../api/settingsApi.js';
import GeneralSection from '../components/GeneralSection.jsx';
import BrandingSection from '../components/BrandingSection.jsx';
import OperationsSection from '../components/OperationsSection.jsx';
import PreviewSection from '../components/PreviewSection.jsx';

const TABS = [
  { key: 'general', label: 'General' },
  { key: 'branding', label: 'Branding' },
  { key: 'operations', label: 'Operations' },
  { key: 'preview', label: 'Preview' },
];

const EDITABLE_FIELDS = [
  'universityName',
  'address',
  'contactNumber',
  'email',
  'contactPerson',
  'timezone',
  'dateFormat',
  'timeFormat',
  'primaryColor',
  'secondaryColor',
  'mobileHeartbeatIntervalSeconds',
  'feedbackSessionTimeoutSeconds',
  'defaultTrendWindowDays',
  'defaultPaginationSize',
  // V2.8 — Satisfaction KPI Targets
  'defaultSatisfactionTarget',
];

function settingsToForm(settings) {
  return Object.fromEntries(EDITABLE_FIELDS.map((field) => [field, settings[field]]));
}

/**
 * Conversion of rawhtml/settings.html. Its General/Branding tabs
 * (Institution info + timezone/date format, colors + logo + live
 * preview) are faithfully preserved; a new Operations tab and a
 * dedicated Preview tab are added per this phase's approved scope. Not
 * converted — Security (password policy, MFA, session lockout, the
 * Archive/Factory-Reset "Danger Zone"), Integrations (Microsoft 365,
 * SMTP, REST API access toggles), and Feedback Configuration
 * (negative-rating alert threshold, mandatory comments, anonymity
 * toggle): none of these have any backing data model or approved scope
 * in docs/PROJECT_SCOPE.md's System Settings list — the same category of
 * scope correction ADR-021/ADR-030 already made for Personnel/Feedback.
 * See docs/SCREEN_INVENTORY.md's own P0.1 audit, which flagged this
 * exact gap the first time this page was inventoried, and
 * docs/DECISIONS.md (ADR-048).
 *
 * Unlike Organization's per-section edit-toggle pattern, this page uses
 * ONE persistent Save/Reset action pair spanning all tabs (matching both
 * rawhtml's own header and this phase's "Allow Save only when changes
 * exist" / "unsaved changes" instructions, which describe a single,
 * page-level dirty state — not four independent ones).
 */
function SettingsPage() {
  const { user } = useAuth();
  const canEdit = user?.role === 'super_admin';

  const { settings, isLoading, error, reload, setSettings } = useSettings();
  const [activeTab, setActiveTab] = useState('general');
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState('');

  // "Adjusting state when a prop changes" (React docs pattern) — syncs
  // the form the moment a new settings object arrives (initial load or a
  // successful save/logo upload), during render rather than in an effect.
  const [prevSettings, setPrevSettings] = useState(settings);
  if (settings !== prevSettings) {
    setPrevSettings(settings);
    if (settings) setForm(settingsToForm(settings));
  }

  const isDirty = Boolean(settings && form && EDITABLE_FIELDS.some((field) => form[field] !== settings[field]));
  useUnsavedChangesWarning(isDirty);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleResetClick() {
    if (!isDirty) return;
    setShowDiscardConfirm(true);
  }

  function confirmReset() {
    setForm(settingsToForm(settings));
    setFieldErrors({});
    setSubmitError('');
    setShowDiscardConfirm(false);
  }

  async function handleSave() {
    if (isSubmitting || !isDirty) return;

    setIsSubmitting(true);
    setSubmitError('');
    setFieldErrors({});
    setSuccessMessage('');

    try {
      const response = await updateSettings(form);
      setSettings(response.data.data.settings);
      setSuccessMessage('Settings updated successfully.');
    } catch (submitException) {
      const responseErrors = submitException.response?.data?.errors;
      if (responseErrors?.length) {
        setFieldErrors(Object.fromEntries(responseErrors.map((e) => [e.field, e.message])));
      }
      setSubmitError(submitException.response?.data?.message || 'Unable to update settings. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUploadLogo(file) {
    setIsUploadingLogo(true);
    setLogoUploadError('');
    setSuccessMessage('');

    try {
      const response = await uploadLogo(file);
      setSettings(response.data.data.settings);
      setSuccessMessage('Logo updated successfully.');
    } catch (uploadException) {
      setLogoUploadError(uploadException.response?.data?.message || 'Unable to upload the logo. Please try again.');
    } finally {
      setIsUploadingLogo(false);
    }
  }

  if (isLoading) {
    return (
      <div>
        <PageTitle title="System Settings" description="Institution-wide configuration for the Feedback Management System." />
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageTitle title="System Settings" description="Institution-wide configuration for the Feedback Management System." />
        <Card className="p-6">
          <ErrorState description="Unable to load settings." onRetry={reload} />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title="System Settings"
          description={
            canEdit
              ? 'Institution-wide configuration for the Feedback Management System.'
              : 'Institution-wide configuration for the Feedback Management System. Read-only — only Super Admin can make changes.'
          }
        />
        {canEdit && (
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleResetClick} disabled={!isDirty || isSubmitting}>
              Reset Changes
            </Button>
            <Button onClick={handleSave} disabled={!isDirty || isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        )}
      </div>

      {successMessage && (
        <p role="status" className="mb-4 rounded-lg bg-tertiary-fixed/40 px-4 py-2 text-sm text-on-tertiary-fixed-variant">
          {successMessage}
        </p>
      )}
      {submitError && (
        <p role="alert" className="mb-4 rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container">
          {submitError}
        </p>
      )}

      <Tabs tabs={TABS} activeKey={activeTab} onChange={setActiveTab} />

      <div className="mt-6" role="tabpanel" id={`tabpanel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
        {activeTab === 'general' && <GeneralSection form={form} errors={fieldErrors} readOnly={!canEdit} onChange={handleChange} />}
        {activeTab === 'branding' && (
          <BrandingSection
            form={form}
            errors={fieldErrors}
            readOnly={!canEdit}
            onChange={handleChange}
            currentLogoUrl={settings.logoUrl}
            onUploadLogo={handleUploadLogo}
            isUploadingLogo={isUploadingLogo}
            uploadError={logoUploadError}
          />
        )}
        {activeTab === 'operations' && <OperationsSection form={form} errors={fieldErrors} readOnly={!canEdit} onChange={handleChange} />}
        {activeTab === 'preview' && <PreviewSection form={form} currentLogoUrl={settings.logoUrl} universityName={settings.universityName} />}
      </div>

      <ConfirmDialog
        open={showDiscardConfirm}
        onClose={() => setShowDiscardConfirm(false)}
        onConfirm={confirmReset}
        title="Discard unsaved changes?"
        description="You have unsaved changes to Settings. Discarding will revert them to the last saved values."
        confirmLabel="Discard"
      />
    </div>
  );
}

export default SettingsPage;
