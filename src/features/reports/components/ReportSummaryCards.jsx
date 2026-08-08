import StatCard from '../../../components/ui/StatCard.jsx';

/**
 * Exactly the eight summary cards this phase's "Summary" scope lists.
 * Reuses the same shared StatCard Dashboard (P7.0) extracted, rather than
 * inventing a second card shell.
 */
const CARD_CONFIG = [
  { key: 'totalFeedback', label: 'Total Feedback', icon: 'forum', tone: 'text-primary' },
  {
    key: 'averageRating',
    label: 'Average Rating',
    icon: 'star',
    tone: 'text-tertiary',
    format: (value) => (value == null ? 'No data yet' : value.toFixed(1)),
  },
  { key: 'feedbackToday', label: 'Feedback Today', icon: 'today', tone: 'text-primary' },
  { key: 'feedbackThisWeek', label: 'Feedback This Week', icon: 'date_range', tone: 'text-primary' },
  { key: 'feedbackThisMonth', label: 'Feedback This Month', icon: 'calendar_month', tone: 'text-primary' },
  { key: 'activeSurveysCount', label: 'Active Surveys', icon: 'fact_check', tone: 'text-tertiary' },
  { key: 'activeTabletsCount', label: 'Active Tablets', icon: 'tablet_android', tone: 'text-tertiary' },
  { key: 'departmentsRepresented', label: 'Departments Represented', icon: 'apartment', tone: 'text-on-surface-variant' },
];

function ReportSummaryCards({ summary, isLoading }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
      {CARD_CONFIG.map((card) => (
        <StatCard
          key={card.key}
          icon={card.icon}
          label={card.label}
          tone={card.tone}
          value={card.format ? card.format(summary[card.key]) : summary[card.key]}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}

export default ReportSummaryCards;
