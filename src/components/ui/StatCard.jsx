import Card from './Card.jsx';
import Icon from './Icon.jsx';

/**
 * Single summary-count card (icon + label + big number). Extracted from
 * Live Monitoring's own inline card markup (P6.2) when Dashboard (P7.0)
 * needed the identical pattern a second time — docs/SCREEN_INVENTORY.md's
 * §5 Design Consistency finding flagged this exact "StatCard reappears
 * with different markup on every module" duplication risk since the P0.1
 * audit; this is that consolidation. Both Live Monitoring's `SummaryCards`
 * and Dashboard's summary cards render this component from their own
 * per-module config array — the config (which counts, which icons) stays
 * feature-owned, only the visual shell is shared.
 */
function StatCard({ icon, label, value, tone = 'text-primary', isLoading = false }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2">
        <Icon name={icon} className={tone} />
        <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</p>
      </div>
      <p className="mt-2 text-2xl font-bold text-on-surface">{isLoading ? '—' : value}</p>
    </Card>
  );
}

export default StatCard;
