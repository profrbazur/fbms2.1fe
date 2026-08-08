import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

const Select = forwardRef(function Select(
  { className = '', children, ...rest },
  ref,
) {
  return (
    <select
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-2 text-sm text-on-surface',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  );
});

export default Select;
