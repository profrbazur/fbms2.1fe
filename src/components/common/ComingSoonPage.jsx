import PageTitle from './PageTitle.jsx';
import Icon from '../ui/Icon.jsx';

/**
 * Shared body for every unimplemented feature route. Each feature's own
 * page file renders this with its title so the route table and the
 * feature folder both exist ahead of that feature's conversion phase,
 * without duplicating this markup per feature.
 */
function ComingSoonPage({ title }) {
  return (
    <div>
      <PageTitle title={title} />
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-outline-variant py-16 text-center">
        <Icon name="construction" className="text-4xl text-outline-variant" />
        <p className="font-medium text-on-surface">Coming Soon</p>
        <p className="max-w-sm text-sm text-on-surface-variant">
          This page has not been implemented yet.
        </p>
      </div>
    </div>
  );
}

export default ComingSoonPage;
