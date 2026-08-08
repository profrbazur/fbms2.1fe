import { cn } from '../../utils/cn.js';

/**
 * Accessible tab list (role="tablist"/"tab"/aria-selected) — rawhtml/
 * never implemented real tab semantics anywhere (see
 * docs/SCREEN_INVENTORY.md §4/§9), so this is built fresh rather than
 * converted from a specific page. Intended for any feature page that
 * needs to split content into named sections (Organization's
 * Profile/Departments/Locations split is the first consumer).
 *
 * tabs: { key, label, icon? }[]
 */
function Tabs({ tabs, activeKey, onChange }) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-outline-variant">
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            id={`tab-${tab.key}`}
            aria-controls={`tabpanel-${tab.key}`}
            onClick={() => onChange(tab.key)}
            className={cn(
              '-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors',
              isActive
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-primary',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
