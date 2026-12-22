import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './useAuth';
import api, {
  clearAccessToken,
  refreshAccessToken,
  setAccessToken,
  setUnauthorizedHandler,
} from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const clearSession = useCallback(() => {
    clearAccessToken();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const authData = await refreshAccessToken();
        if (active && authData?.user) {
          setUser(authData.user);
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setIsBootstrapping(false);
        }
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    const authData = response.data?.data;
    setAccessToken(authData.accessToken);
    setUser(authData.user);
    return authData;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await api.post('/auth/register', payload);
    const authData = response.data?.data;
    setAccessToken(authData.accessToken);
    setUser(authData.user);
    return authData;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const refreshCurrentUser = useCallback(async () => {
    const response = await api.get('/auth/me');
    const summary = response.data?.data;
    if (summary) {
      setUser(summary);
    }
    return summary;
  }, []);

  const updateUserSummary = useCallback((partial) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      login,
      register,
      logout,
      clearSession,
      refreshCurrentUser,
      updateUserSummary,
    }),
    [user, isBootstrapping, login, register, logout, clearSession, refreshCurrentUser, updateUserSummary]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
