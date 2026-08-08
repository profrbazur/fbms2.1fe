import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContext.js';
import { getStoredToken, setStoredToken, clearStoredToken } from '../utils/tokenStorage.js';
import { loginRequest, fetchCurrentUser, logoutRequest } from '../features/auth/authApi.js';

/**
 * Session state lives in Context (per this phase's explicit instruction
 * to avoid Redux/Zustand). On mount, an existing token is revalidated
 * against GET /auth/me rather than trusted blindly, so a token that
 * expired or belongs to a now-deactivated user is dropped immediately.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Starts `true` only when a token exists to revalidate — avoids an
  // unnecessary loading flash when there's nothing to check.
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()));

  useEffect(() => {
    const token = getStoredToken();

    if (!token) {
      return;
    }

    fetchCurrentUser()
      .then((response) => setUser(response.data.data.user))
      .catch(() => {
        clearStoredToken();
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null);
    }

    window.addEventListener('fbms:unauthorized', handleUnauthorized);
    return () =>
      window.removeEventListener('fbms:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await loginRequest(email, password);
    const { token, user: loggedInUser } = response.data.data;

    setStoredToken(token);
    setUser(loggedInUser);

    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Version 1 logout is client-side invalidation only — proceed
      // with clearing local state even if the network call fails.
    }

    clearStoredToken();
    setUser(null);
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
