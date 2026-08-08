import Card from '../../../components/ui/Card.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import { resolveLogoUrl } from '../utils/resolveLogoUrl.js';

/**
 * "Display current logo. Display live theme colors." — reflects the
 * form's in-progress (possibly unsaved) color selections live, so an
 * admin can preview a palette change before committing it; the logo
 * itself always reflects the already-uploaded, already-saved image
 * (logo upload is immediate/separate from the Save button — see
 * BrandingSection). A miniature mock UI swatch is adapted from
 * rawhtml/settings.html's own Branding-tab live-preview sidebar panel.
 */
function PreviewSection({ form, currentLogoUrl, universityName }) {
  const resolvedLogoUrl = resolveLogoUrl(currentLogoUrl);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="p-6 lg:col-span-2">
        <SectionHeader title="Current Logo" description="The logo currently in use across the admin portal and mobile app." />
        <div className="flex h-32 w-32 items-center justify-center rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-high">
          {resolvedLogoUrl ? (
            <img src={resolvedLogoUrl} alt={`${universityName} logo`} className="h-full w-full object-contain p-2" />
          ) : (
            <span className="text-xs text-on-surface-variant">No logo uploaded</span>
          )}
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-outline-variant pt-6 sm:grid-cols-2">
          <SummaryRow label="Institution" value={form.universityName} />
          <SummaryRow label="Contact" value={`${form.contactPerson} · ${form.email}`} />
          <SummaryRow label="Timezone" value={form.timezone} />
          <SummaryRow label="Date / Time Format" value={`${form.dateFormat} · ${form.timeFormat}`} />
          <SummaryRow label="Mobile Heartbeat" value={`${form.mobileHeartbeatIntervalSeconds}s`} />
          <SummaryRow label="Feedback Session Timeout" value={`${form.feedbackSessionTimeoutSeconds}s`} />
          <SummaryRow label="Default Trend Window" value={`${form.defaultTrendWindowDays} days`} />
          <SummaryRow label="Default Pagination Size" value={`${form.defaultPaginationSize} rows`} />
        </dl>
      </Card>

      <Card className="sticky top-24 p-6">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Live Theme Preview</p>
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container shadow-inner">
          <div className="flex h-10 items-center px-4" style={{ backgroundColor: form.primaryColor }}>
            <div className="h-2 w-20 rounded-full bg-white/30" />
          </div>
          <div className="space-y-4 p-4">
            <div className="flex gap-2">
              <div className="h-8 w-1/3 rounded-lg" style={{ backgroundColor: form.primaryColor }} />
              <div className="h-8 w-1/3 rounded-lg" style={{ backgroundColor: form.secondaryColor }} />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-outline-variant" />
              <div className="h-4 w-3/4 rounded bg-outline-variant" />
            </div>
            <div className="h-24 w-full rounded-xl border border-outline-variant bg-white shadow-sm" />
          </div>
        </div>
        <p className="mt-4 text-center text-xs italic text-on-surface-variant">
          Estimated interface appearance based on the current color selections.
        </p>
      </Card>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</dt>
      <dd className="mt-1 text-sm text-on-surface">{value}</dd>
    </div>
  );
}

export default PreviewSection;
