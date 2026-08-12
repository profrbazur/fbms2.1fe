import Icon from '../../../components/ui/Icon.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';

const INSIGHT_ICONS = {
  highest_feedback_month: 'calendar_month',
  consecutive_trend: 'trending_up',
  best_category: 'thumb_up',
  worst_category: 'priority_high',
  percentage_change: 'percent',
  current_vs_previous: 'compare_arrows',
  recent_rating_trend: 'insights',
};

/**
 * V2.9 — deterministic numeric insights (backend/docs/v2/
 * V2_9_ADVANCED_ANALYTICS.md's "Deterministic Insights... do NOT require
 * ML"). Renders exactly the server-composed `label` string for each
 * insight — no client-side interpretation or additional wording is
 * invented here, keeping every displayed statement traceable to a real
 * computed value.
 */
function InsightsList({ insights = [] }) {
  if (insights.length === 0) {
    return <EmptyState icon="insights" title="No insights yet" description="Insights will appear once there is enough feedback data to compute them." />;
  }

  return (
    <ul className="space-y-3">
      {insights.map((insight) => (
        <li key={insight.type} className="flex items-start gap-3">
          <Icon name={INSIGHT_ICONS[insight.type] ?? 'insights'} className="mt-0.5 text-primary" />
          <span className="text-sm text-on-surface">{insight.label}</span>
        </li>
      ))}
    </ul>
  );
}

export default InsightsList;
