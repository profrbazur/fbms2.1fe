/**
 * Plain, read-only code sample block. Deliberately not syntax-highlighted
 * (no new highlighting dependency) — content is short, curated snippets,
 * not large files.
 */
function CodeBlock({ children, label }) {
  return (
    <div className="my-2">
      {label && <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-on-surface-variant/80">{label}</p>}
      <pre className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-low p-3 text-xs text-on-surface">
        <code>{children}</code>
      </pre>
    </div>
  );
}

export default CodeBlock;
