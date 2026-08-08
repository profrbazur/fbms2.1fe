import { useEffect, useState } from 'react';

/**
 * Tracks whether a CSS media query currently matches. Used for
 * mobile/desktop Sidebar behavior instead of duplicating breakpoint
 * logic across components. `query` is expected to be a stable string
 * for the lifetime of the calling component.
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const listener = (event) => setMatches(event.matches);

    mediaQueryList.addEventListener('change', listener);

    return () => mediaQueryList.removeEventListener('change', listener);
  }, [query]);

  return matches;
}
