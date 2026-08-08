import { cn } from '../../utils/cn.js';

/**
 * Renders a Material Symbols Outlined glyph by name, e.g. <Icon name="dashboard" />.
 * Matches the icon font already used throughout the approved rawhtml designs.
 */
function Icon({ name, className = '', ...rest }) {
  return (
    <span
      className={cn('material-symbols-outlined', className)}
      aria-hidden="true"
      {...rest}
    >
      {name}
    </span>
  );
}

export default Icon;
