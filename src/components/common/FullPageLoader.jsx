import Loader from '../ui/Loader.jsx';

function FullPageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <Loader size="lg" />
      <p className="text-sm text-on-surface-variant">{label}</p>
    </div>
  );
}

export default FullPageLoader;
