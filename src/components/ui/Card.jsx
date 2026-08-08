import { cn } from '../../utils/cn.js';

function Card({ className = '', children, ...rest }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;
