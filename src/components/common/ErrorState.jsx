import Icon from '../ui/Icon.jsx';
import Button from '../ui/Button.jsx';

/**
 * Standard "request failed" state. rawhtml/ never implemented this state
 * on any page (see docs/SCREEN_INVENTORY.md) — every feature page should
 * use this instead of inventing its own.
 */
function ErrorState({
  title = 'Something went wrong',
  description = 'Please try again. If the problem continues, contact support.',
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Icon name="error" className="text-4xl text-error" />
      <p className="font-medium text-on-surface">{title}</p>
      <p className="max-w-sm text-sm text-on-surface-variant">{description}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export default ErrorState;
