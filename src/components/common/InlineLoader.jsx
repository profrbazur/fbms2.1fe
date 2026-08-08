import Loader from '../ui/Loader.jsx';

function InlineLoader({ label = 'Loading…' }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-on-surface-variant">
      <Loader size="sm" />
      {label}
    </span>
  );
}

export default InlineLoader;
