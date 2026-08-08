import Card from '../../../components/ui/Card.jsx';
import Input from '../../../components/ui/Input.jsx';
import Textarea from '../../../components/ui/Textarea.jsx';
import Select from '../../../components/ui/Select.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import SettingField from './SettingField.jsx';
import { DATE_FORMAT_OPTIONS, TIME_FORMAT_OPTIONS, getTimezoneOptions } from '../constants/index.js';

/**
 * Institution Information + General display preferences — converted
 * from rawhtml/settings.html's "General" tab, which already bundled
 * institution name/timezone/date format together. "System Administrator
 * Email" (a second, separate email field in the raw HTML) is dropped —
 * only "Contact Email" is in this phase's approved Institution field
 * list (docs/PROJECT_SCOPE.md); Time Format and Contact Person are added
 * since the raw HTML never modeled them but this phase's scope requires
 * both.
 */
function GeneralSection({ form, errors, readOnly, onChange }) {
  const timezoneOptions = getTimezoneOptions();

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <SectionHeader title="Institution Information" description="Shown across the administration portal and the future mobile app." />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <SettingField label="Institution Name" htmlFor="universityName" error={errors.universityName}>
            <Input
              id="universityName"
              value={form.universityName}
              onChange={(e) => onChange('universityName', e.target.value)}
              disabled={readOnly}
              required
            />
          </SettingField>
          <SettingField label="Contact Person" htmlFor="contactPerson" error={errors.contactPerson}>
            <Input
              id="contactPerson"
              value={form.contactPerson}
              onChange={(e) => onChange('contactPerson', e.target.value)}
              disabled={readOnly}
              required
            />
          </SettingField>
          <SettingField label="Contact Number" htmlFor="contactNumber" error={errors.contactNumber}>
            <Input
              id="contactNumber"
              value={form.contactNumber}
              onChange={(e) => onChange('contactNumber', e.target.value)}
              disabled={readOnly}
              required
            />
          </SettingField>
          <SettingField label="Contact Email" htmlFor="email" error={errors.email}>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => onChange('email', e.target.value)}
              disabled={readOnly}
              required
            />
          </SettingField>
          <SettingField label="Institution Address" htmlFor="address" error={errors.address} className="md:col-span-2">
            <Textarea
              id="address"
              rows={2}
              value={form.address}
              onChange={(e) => onChange('address', e.target.value)}
              disabled={readOnly}
              required
            />
          </SettingField>
        </div>
      </Card>

      <Card className="p-6">
        <SectionHeader title="General" description="Display preferences. Stored for future use — not yet applied to date/time rendering across the app (see Known Limitations)." />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <SettingField label="Timezone" htmlFor="timezone" error={errors.timezone}>
            <Select id="timezone" value={form.timezone} onChange={(e) => onChange('timezone', e.target.value)} disabled={readOnly}>
              {timezoneOptions.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </Select>
          </SettingField>
          <SettingField label="Date Format" htmlFor="dateFormat" error={errors.dateFormat}>
            <Select id="dateFormat" value={form.dateFormat} onChange={(e) => onChange('dateFormat', e.target.value)} disabled={readOnly}>
              {DATE_FORMAT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </SettingField>
          <SettingField label="Time Format" htmlFor="timeFormat" error={errors.timeFormat}>
            <Select id="timeFormat" value={form.timeFormat} onChange={(e) => onChange('timeFormat', e.target.value)} disabled={readOnly}>
              {TIME_FORMAT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </SettingField>
        </div>
      </Card>
    </div>
  );
}

export default GeneralSection;
