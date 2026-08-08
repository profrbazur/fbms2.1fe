import { useEffect } from 'react';

/**
 * Standard `beforeunload` guard — covers an actual browser tab
 * close/refresh/external-navigation while the Settings form is dirty.
 * This app's router is plain declarative `<BrowserRouter>` (see
 * frontend/src/App.jsx), not a data router created via
 * `createBrowserRouter` — React Router's `useBlocker`/`unstable_usePrompt`
 * require a data router and are not available here. Migrating the whole
 * app's routing architecture to unlock that hook, just for this one
 * page, was judged out of this phase's scope (an unrelated, risky
 * refactor) — see docs/DECISIONS.md. In-app navigation away from
 * Settings via the Sidebar/other links while dirty is therefore NOT
 * blocked; this is a documented, deliberate limitation, not an
 * oversight.
 */
export function useUnsavedChangesWarning(isDirty) {
  useEffect(() => {
    if (!isDirty) return undefined;

    function handleBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = '';
    }

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);
}
