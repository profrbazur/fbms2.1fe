/**
 * Single place that knows the localStorage key for the auth token.
 * Used by AuthContext (React state) and the Axios interceptor (outside
 * React) so both agree on where the token lives.
 *
 * Security note: localStorage is readable by any script on the page,
 * so a successful XSS attack could steal the token. This is an accepted,
 * documented trade-off for this phase (see docs/DECISIONS.md ADR-015) —
 * httpOnly cookies would be the hardened alternative and are recommended
 * as a future improvement once CSRF handling exists to go with them.
 */
const TOKEN_KEY = 'fbms-auth-token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}
