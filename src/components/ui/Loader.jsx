import { cn } from '../../utils/cn.js';

const SIZES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-10 w-10 border-4',
};

/**
 * Basic spinner primitive. FullPageLoader/InlineLoader (components/common)
 * compose this into higher-level, contextual loading states.
 */
function Loader({ size = 'md', className = '' }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block animate-spin rounded-full border-outline-variant border-t-primary',
        SIZES[size],
        className,
      )}
    />
  );
}

export default Loader;
