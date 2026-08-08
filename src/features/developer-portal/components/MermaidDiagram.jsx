import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

let mermaidInitialized = false;

function ensureMermaidInitialized() {
  if (mermaidInitialized) return;
  mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' });
  mermaidInitialized = true;
}

/**
 * Renders one Mermaid flow diagram from a plain-text definition. Used
 * only in the Developer Portal (P9.2) — no other page in this project
 * needs a diagram. Rendering failures (e.g. jsdom in the automated test
 * environment, which lacks the SVG layout APIs Mermaid needs) degrade to
 * a plain-text fallback rather than crashing the page.
 */
function MermaidDiagram({ id, definition, title }) {
  const containerRef = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    ensureMermaidInitialized();

    mermaid
      .render(`mermaid-diagram-${id}`, definition)
      .then(({ svg }) => {
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      })
      .catch(() => {
        if (!cancelled) setError('Diagram preview is unavailable in this environment.');
      });

    return () => {
      cancelled = true;
    };
  }, [id, definition]);

  return (
    <div className="my-4">
      {title && <p className="mb-2 text-sm font-semibold text-on-surface">{title}</p>}
      <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-low p-4">
        {error ? (
          <pre className="whitespace-pre-wrap text-xs text-on-surface-variant">{definition}</pre>
        ) : (
          <div ref={containerRef} data-testid={`mermaid-${id}`} />
        )}
      </div>
    </div>
  );
}

export default MermaidDiagram;
