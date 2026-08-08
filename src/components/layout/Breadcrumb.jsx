import { Link, useLocation } from 'react-router-dom';
import { flattenNavigation } from '../../config/navigation.js';
import Icon from '../ui/Icon.jsx';

function humanize(segment) {
  return segment
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Derives its trail from the current URL and the navigation config —
 * no per-page breadcrumb wiring required.
 */
function Breadcrumb() {
  const { pathname } = useLocation();
  const labels = flattenNavigation();
  const segments = pathname.split('/').filter(Boolean);

  const crumbs = segments.map((segment, index) => {
    const path = `/${segments.slice(0, index + 1).join('/')}`;
    return {
      path,
      label: labels[path] ?? humanize(segment),
      isLast: index === segments.length - 1,
    };
  });

  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      {crumbs.map((crumb) => (
        <span key={crumb.path} className="flex items-center gap-1">
          {crumb.isLast ? (
            <span className="font-semibold text-on-surface">{crumb.label}</span>
          ) : (
            <>
              <Link to={crumb.path} className="text-on-surface-variant hover:text-primary">
                {crumb.label}
              </Link>
              <Icon name="chevron_right" className="text-base text-on-surface-variant" />
            </>
          )}
        </span>
      ))}
    </nav>
  );
}

export default Breadcrumb;
