/**
 * Centralized, non-visual theme constants for use in JS logic (layout
 * math, responsive hooks, etc.). Colors, radii, and font family live in
 * src/index.css (`@theme`) as Tailwind design tokens; they are not
 * duplicated here to avoid two sources of truth.
 */

export const sidebarWidth = {
  expanded: 280,
  collapsed: 84,
};

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export const spacing = {
  marginMobile: 16,
  marginDesktop: 32,
  gutter: 24,
  containerMax: 1440,
};

export const typography = {
  fontFamily: "'Inter', system-ui, 'Segoe UI', Roboto, sans-serif",
};
