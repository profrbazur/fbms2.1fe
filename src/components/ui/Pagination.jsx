import Icon from './Icon.jsx';
import { cn } from '../../utils/cn.js';

/**
 * Single pagination implementation intended to replace the several
 * inconsistent pagination footers found across rawhtml/.
 */
function Pagination({ page, totalPages, onPageChange }) {
  const canGoPrevious = page > 1;
  const canGoNext = page < totalPages;

  return (
    <div className="flex items-center justify-between px-2 py-2">
      <span className="text-xs text-on-surface-variant">
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!canGoPrevious}
          onClick={() => onPageChange(page - 1)}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-container',
            'disabled:opacity-30 disabled:cursor-not-allowed',
          )}
          aria-label="Previous page"
        >
          <Icon name="chevron_left" />
        </button>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => onPageChange(page + 1)}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-container',
            'disabled:opacity-30 disabled:cursor-not-allowed',
          )}
          aria-label="Next page"
        >
          <Icon name="chevron_right" />
        </button>
      </div>
    </div>
  );
}

export default Pagination;
