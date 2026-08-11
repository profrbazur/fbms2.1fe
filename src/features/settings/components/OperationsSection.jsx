import Card from '../../../components/ui/Card.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import SectionHeader from '../../../components/common/SectionHeader.jsx';
import SettingField from './SettingField.jsx';
import { TREND_WINDOW_OPTIONS } from '../constants/index.js';

/**
 * Operational Settings — no rawhtml/settings.html source (that page
 * never modeled these; see docs/SCREEN_INVENTORY.md's scope note on
 * this exact page). `mobileHeartbeatIntervalSeconds`/
 * `defaultTrendWindowDays` are genuinely live configuration — the former
 * already drove Live Monitoring/mobile heartbeat cadence before this
 * phase, the latter now drives Dashboard/Reports' Feedback Trend
 * fallback (analyticsService.js). `feedbackSessionTimeoutSeconds` is
 * exposed to the future Android client only (no backend enforcement
 * exists in Version 1); `defaultPaginationSize` is stored/validated but
 * not yet wired into existing list endpoints (see Known Limitations).
 */
function OperationsSection({ form, errors, readOnly, onChange }) {
  return (
    <Card className="p-6">
      <SectionHeader title="Operational Settings" description="Mobile kiosk cadence and report defaults." />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <SettingField
          label="Mobile Heartbeat Interval (seconds)"
          htmlFor="mobileHeartbeatIntervalSeconds"
          error={errors.mobileHeartbeatIntervalSeconds}
          description="How often a kiosk reports in. Minimum 30 seconds."
        >
          <Input
            id="mobileHeartbeatIntervalSeconds"
            type="number"
            min={30}
            value={form.mobileHeartbeatIntervalSeconds}
            onChange={(e) => onChange('mobileHeartbeatIntervalSeconds', Number(e.target.value))}
            disabled={readOnly}
          />
        </SettingField>

        <SettingField
          label="Feedback Session Timeout (seconds)"
          htmlFor="feedbackSessionTimeoutSeconds"
          error={errors.feedbackSessionTimeoutSeconds}
          description="How long an idle kiosk feedback session stays open before resetting."
        >
          <Input
            id="feedbackSessionTimeoutSeconds"
            type="number"
            min={30}
            max={3600}
            value={form.feedbackSessionTimeoutSeconds}
            onChange={(e) => onChange('feedbackSessionTimeoutSeconds', Number(e.target.value))}
            disabled={readOnly}
          />
        </SettingField>

        <SettingField
          label="Default Trend Window"
          htmlFor="defaultTrendWindowDays"
          error={errors.defaultTrendWindowDays}
          description="Fallback range for Dashboard/Reports feedback trend charts."
        >
          <Select
            id="defaultTrendWindowDays"
            value={form.defaultTrendWindowDays}
            onChange={(e) => onChange('defaultTrendWindowDays', Number(e.target.value))}
            disabled={readOnly}
          >
            {TREND_WINDOW_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </SettingField>

        <SettingField
          label="Default Pagination Size"
          htmlFor="defaultPaginationSize"
          error={errors.defaultPaginationSize}
          description="Rows per page for new list views (1-100)."
        >
          <Input
            id="defaultPaginationSize"
            type="number"
            min={1}
            max={100}
            step={1}
            value={form.defaultPaginationSize}
            onChange={(e) => onChange('defaultPaginationSize', Number(e.target.value))}
            disabled={readOnly}
          />
        </SettingField>

        <SettingField
          label="Default Satisfaction Target"
          htmlFor="defaultSatisfactionTarget"
          error={errors.defaultSatisfactionTarget}
          description="Institution-wide Satisfaction KPI target (1-5 rating scale). A department can override this individually."
        >
          <Input
            id="defaultSatisfactionTarget"
            type="number"
            min={1}
            max={5}
            step={0.1}
            value={form.defaultSatisfactionTarget}
            onChange={(e) => onChange('defaultSatisfactionTarget', Number(e.target.value))}
            disabled={readOnly}
          />
        </SettingField>
      </div>
    </Card>
  );
}

export default OperationsSection;
