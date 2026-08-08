import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import MermaidDiagram from './MermaidDiagram.jsx';

/**
 * V2.1.1 regression test for the Developer Portal DOM-leak bug: Mermaid's
 * own `render(id, text)` (no 3rd/container argument) stages its work
 * directly on `document.body` and only cleans that scratch node up on the
 * success path — a render failure (the norm in jsdom, which lacks the SVG
 * layout APIs Mermaid needs — see MermaidDiagram.jsx's own comment)
 * permanently orphaned a `<div id="dmermaid-diagram-...">` as a sibling of
 * the app root, immune to React unmount/route changes. Asserts no such
 * top-level node ever lands on `document.body`, before or after unmount.
 */
function strayMermaidBodyChildren() {
  return Array.from(document.body.children).filter(
    (el) => el.id && el.id.includes('mermaid-diagram-'),
  );
}

describe('MermaidDiagram', () => {
  it('never leaves a diagram/error node directly on document.body, even when rendering fails and after unmount', async () => {
    const { unmount } = render(
      <MermaidDiagram id="leak-check" definition="graph TD; A-->B" title="Leak Check" />,
    );

    // Let the async mermaid.render() promise settle (resolve or reject).
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(strayMermaidBodyChildren()).toHaveLength(0);

    unmount();

    expect(strayMermaidBodyChildren()).toHaveLength(0);
  });
});
