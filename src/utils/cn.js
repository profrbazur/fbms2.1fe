/**
 * Minimal className joiner (falsy values dropped). Avoids adding a
 * dependency (clsx/tailwind-merge) for what the shell currently needs.
 */
export function cn(...classNames) {
  return classNames.filter(Boolean).join(' ');
}
