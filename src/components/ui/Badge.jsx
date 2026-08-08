import { cn } from '../../utils/cn.js';

/**
 * Single status-label component intended to replace the ~5 incompatible
 * pill styles found across rawhtml/ (see docs/SCREEN_INVENTORY.md §5).
 * Feature pages should map their domain status to one of these
 * semantic variants rather than inventing new colors per page.
 */
const VARIANTS = {
  neutral: 'bg-surface-container-high text-on-surface-variant',
  success: 'bg-tertiary-fixed/40 text-on-tertiary-fixed-variant',
  warning: 'bg-secondary-container text-on-secondary-fixed-variant',
  danger: 'bg-error-container text-on-error-container',
  info: 'bg-primary-fixed/40 text-on-primary-fixed-variant',
};

function Badge({ variant = 'neutral', className = '', children, ...rest }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide',
        VARIANTS[variant] ?? VARIANTS.neutral,
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

export default Badge;
