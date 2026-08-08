import StatCard from '../../../components/ui/StatCard.jsx';

const CARD_CONFIG = [
  { key: 'onlineCount', label: 'Online Tablets', icon: 'wifi', tone: 'text-tertiary' },
  { key: 'offlineCount', label: 'Offline Tablets', icon: 'wifi_off', tone: 'text-secondary' },
  { key: 'inactiveCount', label: 'Inactive Tablets', icon: 'block', tone: 'text-error' },
  { key: 'feedbackToday', label: 'Feedback Submitted Today', icon: 'forum', tone: 'text-primary' },
  { key: 'activeSurveysCount', label: 'Active Surveys', icon: 'fact_check', tone: 'text-primary' },
  { key: 'departmentsCount', label: 'Departments', icon: 'apartment', tone: 'text-on-surface-variant' },
  { key: 'locationsCount', label: 'Locations', icon: 'location_on', tone: 'text-on-surface-variant' },
];

/**
 * Dashboard cards for the Live Monitoring summary. Read-only counts —
 * no card is clickable/actionable in P6.2 (that would start pulling in
 * navigation/filtering side effects beyond this phase's "operational
 * monitoring only" scope). Renders the shared `StatCard` shell
 * (`components/ui/StatCard.jsx`, extracted in P7.0) from this module's own
 * count config.
 */
function SummaryCards({ summary, isLoading }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
      {CARD_CONFIG.map((card) => (
        <StatCard
          key={card.key}
          icon={card.icon}
          label={card.label}
          tone={card.tone}
          value={summary[card.key]}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}

export default SummaryCards;
