import Icon from '../ui/Icon.jsx';

/**
 * Standard "no data" state. rawhtml/ never implemented this state on any
 * page (see docs/SCREEN_INVENTORY.md) — every feature page should use
 * this instead of inventing its own.
 */
function EmptyState({
  icon = 'inbox',
  title = 'Nothing here yet',
  description,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Icon name={icon} className="text-4xl text-outline-variant" />
      <p className="font-medium text-on-surface">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-on-surface-variant">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export default EmptyState;
