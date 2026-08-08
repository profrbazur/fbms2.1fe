import Card from '../../../components/ui/Card.jsx';
import Select from '../../../components/ui/Select.jsx';
import Input from '../../../components/ui/Input.jsx';
import Button from '../../../components/ui/Button.jsx';
import Icon from '../../../components/ui/Icon.jsx';

/**
 * Global filter bar driving every section of the report — date range,
 * department (Super Admin only, per this phase's "Department Head and
 * Personnel must always remain server-side scoped" rule: the control
 * itself is hidden rather than shown-but-ineffective for scoped roles),
 * location, survey. Every change is applied immediately (no separate
 * "Apply" round trip beyond the date inputs, which commit on blur/change
 * like every other control) — `useFeedbackSummaryReport`'s dependency
 * array reloads automatically.
 */
function ReportFiltersBar({
  isSuperAdmin,
  dateFrom,
  dateTo,
  departmentId,
  locationId,
  surveyId,
  departments,
  locations,
  surveys,
  onChange,
  onClear,
  onExport,
  exportDisabled,
}) {
  return (
    <Card className="mb-6 p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <label htmlFor="report-date-from" className="mb-1 block text-xs font-semibold uppercase text-on-surface-variant">
            Start Date
          </label>
          <Input
            id="report-date-from"
            type="date"
            value={dateFrom}
            onChange={(e) => onChange({ dateFrom: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="report-date-to" className="mb-1 block text-xs font-semibold uppercase text-on-surface-variant">
            End Date
          </label>
          <Input
            id="report-date-to"
            type="date"
            value={dateTo}
            onChange={(e) => onChange({ dateTo: e.target.value })}
          />
        </div>

        {isSuperAdmin && (
          <div>
            <label htmlFor="report-department" className="mb-1 block text-xs font-semibold uppercase text-on-surface-variant">
              Department
            </label>
            <Select id="report-department" value={departmentId} onChange={(e) => onChange({ departmentId: e.target.value })}>
              <option value="">All Departments</option>
              {departments.map((department) => (
                <option key={department._id} value={department._id}>
                  {department.name}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div>
          <label htmlFor="report-location" className="mb-1 block text-xs font-semibold uppercase text-on-surface-variant">
            Location
          </label>
          <Select id="report-location" value={locationId} onChange={(e) => onChange({ locationId: e.target.value })}>
            <option value="">All Locations</option>
            {locations.map((location) => (
              <option key={location._id} value={location._id}>
                {location.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="report-survey" className="mb-1 block text-xs font-semibold uppercase text-on-surface-variant">
            Survey
          </label>
          <Select id="report-survey" value={surveyId} onChange={(e) => onChange({ surveyId: e.target.value })}>
            <option value="">All Surveys</option>
            {surveys.map((survey) => (
              <option key={survey._id} value={survey._id}>
                {survey.title}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-end gap-2">
          <Button variant="outline" className="flex-1" onClick={onClear}>
            <Icon name="filter_list_off" className="text-base" />
            Clear
          </Button>
          <Button variant="secondary" onClick={onExport} disabled={exportDisabled} aria-label="Export CSV">
            <Icon name="download" className="text-base" />
            CSV
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default ReportFiltersBar;
