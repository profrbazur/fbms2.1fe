import { useCallback, useEffect, useState } from 'react';
import { SidebarContext } from './sidebarContext.js';

const STORAGE_KEY = 'fbms-sidebar-collapsed';

/**
 * Holds desktop collapse state (persisted, mirrors rawhtml's
 * `cfm-sidebar-collapsed` behavior) and mobile off-canvas open state.
 */
export function SidebarProvider({ children }) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(collapsed));
  }, [collapsed]);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  const toggleMobileOpen = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const value = {
    collapsed,
    toggleCollapsed,
    mobileOpen,
    toggleMobileOpen,
    closeMobile,
  };

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}
