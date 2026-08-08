import { Link } from 'react-router-dom';
import Icon from '../../ui/Icon.jsx';
import Button from '../../ui/Button.jsx';

/**
 * Shared full-page error layout. 404/500/401/403 pages differ only in
 * copy/icon, so they render this instead of duplicating markup.
 */
function StatusErrorPage({ code, icon, title, description }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 text-center">
      <Icon name={icon} className="text-5xl text-outline-variant" />
      <p className="text-sm font-bold uppercase tracking-widest text-outline">
        Error {code}
      </p>
      <h1 className="text-2xl font-semibold text-primary">{title}</h1>
      <p className="max-w-sm text-sm text-on-surface-variant">{description}</p>
      <Button className="mt-2" onClick={() => window.history.back()}>
        Go Back
      </Button>
      <Link to="/dashboard" className="text-sm text-primary hover:underline">
        Return to Dashboard
      </Link>
    </div>
  );
}

export default StatusErrorPage;
