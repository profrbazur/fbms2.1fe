import Card from '../../../components/ui/Card.jsx';
import Input from '../../../components/ui/Input.jsx';
import FileUpload from '../../../components/ui/FileUpload.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import SettingField from './SettingField.jsx';
import { resolveLogoUrl } from '../utils/resolveLogoUrl.js';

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
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} placeholder="#002E1F" required />
    </div>
  );
}

/**
 * Visual Identity — converted from rawhtml/settings.html's "Branding"
 * tab. The raw HTML's third "Accent Color" swatch is dropped (only
 * Primary/Secondary exist in the approved data model — see
 * docs/SCREEN_INVENTORY.md's own scope note on this exact page). Logo
 * upload submits immediately on file selection (via `onUploadLogo`,
 * bypassing the page-level Save button) since it is its own dedicated
 * endpoint/action, not a field on the tracked form — mirrors Tablets'
 * regenerate-token action living outside that page's own edit form.
 */
function BrandingSection({ form, errors, readOnly, onChange, currentLogoUrl, onUploadLogo, isUploadingLogo, uploadError }) {
  return (
    <Card className="p-6">
      <SectionHeader title="Visual Identity" description="Primary/secondary colors and the institution logo." />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <SettingField label="Primary Color" htmlFor="primaryColor" error={errors.primaryColor}>
          <ColorField id="primaryColor" value={form.primaryColor} onChange={(value) => onChange('primaryColor', value)} disabled={readOnly} />
        </SettingField>
        <SettingField label="Secondary Color" htmlFor="secondaryColor" error={errors.secondaryColor}>
          <ColorField id="secondaryColor" value={form.secondaryColor} onChange={(value) => onChange('secondaryColor', value)} disabled={readOnly} />
        </SettingField>
      </div>

      <div className="mt-8 border-t border-outline-variant pt-6">
        <p className="mb-4 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">System Logo</p>
        <FileUpload
          previewUrl={resolveLogoUrl(currentLogoUrl)}
          previewAlt="Institution logo"
          hint="PNG, JPEG, WEBP, or SVG. Max 2MB."
          isUploading={isUploadingLogo}
          disabled={readOnly}
          onSelectFile={onUploadLogo}
        />
        {uploadError && (
          <p className="mt-2 text-xs text-error" role="alert">
            {uploadError}
          </p>
        )}
      </div>
    </Card>
  );
}

export default BrandingSection;
