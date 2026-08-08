import Card from '../../../components/ui/Card.jsx';

/**
 * One anchor-linkable documentation section (used by the Developer
 * Portal's Table of Contents). `scroll-mt-*` keeps the sticky TopBar
 * from covering the heading when a reader jumps to an anchor.
 */
function DocSection({ id, title, children }) {
  return (
    <Card id={id} className="scroll-mt-24 p-6">
      <h2 className="mb-4 text-xl font-semibold text-on-surface">{title}</h2>
      <div className="space-y-4 text-sm leading-relaxed text-on-surface-variant">{children}</div>
    </Card>
  );
}

export default DocSection;
