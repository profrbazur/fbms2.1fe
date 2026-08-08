import StatCard from '../../../components/ui/StatCard.jsx';

/**
 * Exactly the ten cards this phase's objective lists. "Pending Issues" is
 * deliberately not one of them — the current data model has no
 * review-status/flag concept on FeedbackSession (ADR-027: immutable by
 * omission; ADR-030: the raw HTML's review-workflow UI was never
 * converted), so there is nothing real to count. Per the objective's own
 * "otherwise omit" instruction, it's omitted rather than faked.
 */
const CARD_CONFIG = [
  { key: 'departmentsCount', label: 'Total Departments', icon: 'apartment', tone: 'text-on-surface-variant' },
  { key: 'locationsCount', label: 'Total Locations', icon: 'location_on', tone: 'text-on-surface-variant' },
  { key: 'personnelCount', label: 'Total Personnel', icon: 'groups', tone: 'text-on-surface-variant' },
  { key: 'tabletsCount', label: 'Total Tablets', icon: 'tablet_android', tone: 'text-primary' },
  { key: 'onlineTabletsCount', label: 'Online Tablets', icon: 'wifi', tone: 'text-tertiary' },
  { key: 'offlineTabletsCount', label: 'Offline Tablets', icon: 'wifi_off', tone: 'text-secondary' },
  { key: 'activeSurveysCount', label: 'Active Surveys', icon: 'fact_check', tone: 'text-primary' },
  { key: 'feedbackToday', label: 'Feedback Today', icon: 'today', tone: 'text-primary' },
  { key: 'totalFeedback', label: 'Total Feedback', icon: 'forum', tone: 'text-primary' },
  {
    key: 'averageRating',
    label: 'Average Rating',
    icon: 'star',
    tone: 'text-tertiary',
    format: (value) => (value == null ? 'No data yet' : value.toFixed(1)),
  },
];

function SummaryCards({ cards, isLoading }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {CARD_CONFIG.map((card) => (
        <StatCard
          key={card.key}
          icon={card.icon}
          label={card.label}
          tone={card.tone}
          value={card.format ? card.format(cards[card.key]) : cards[card.key]}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}

export default SummaryCards;
