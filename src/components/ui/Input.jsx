import { forwardRef } from 'react';
import Icon from './Icon.jsx';
import { cn } from '../../utils/cn.js';

/**
 * `leadingIcon`/`trailingIcon` accept a Material Symbols name string.
 * `trailingAction` accepts a full element (e.g. a password-visibility
 * toggle button) when an icon alone isn't interactive enough.
 */
const Input = forwardRef(function Input(
  { className = '', leadingIcon, trailingIcon, trailingAction, ...rest },
  ref,
) {
  const hasLeading = Boolean(leadingIcon);
  const hasTrailing = Boolean(trailingIcon || trailingAction);

  const input = (
    <input
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-outline-variant bg-surface-container-lowest py-2 text-sm text-on-surface',
        hasLeading ? 'pl-10' : 'pl-4',
        hasTrailing ? 'pr-10' : 'pr-4',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className,
      )}
      {...rest}
    />
  );

  if (!hasLeading && !hasTrailing) {
    return input;
  }

  return (
    <div className="relative">
      {hasLeading && (
        <Icon
          name={leadingIcon}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant"
        />
      )}
      {input}
      {trailingAction ??
        (trailingIcon && (
          <Icon
            name={trailingIcon}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-outline-variant"
          />
        ))}
    </div>
  );
});

export default Input;
