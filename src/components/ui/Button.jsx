import { cn } from '../../utils/cn.js';

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:bg-primary-container',
  secondary:
    'bg-surface-container text-on-surface hover:bg-surface-container-high',
  outline:
    'bg-transparent text-on-surface border border-outline-variant hover:bg-surface-container',
  danger: 'bg-error text-on-error hover:opacity-90',
  ghost: 'bg-transparent text-on-surface hover:bg-surface-container',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-2.5 text-base',
};

function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export default Button;
