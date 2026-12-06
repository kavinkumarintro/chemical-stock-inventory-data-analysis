import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getSession, setSession } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(getSession());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const s = getSession();
      if (!s?.access) { setLoading(false); return; }
      try {
        const { data } = await api.get('/auth/profile');
        const next = { ...s, user: data };
        setSession(next); setSessionState(next);
      } catch {
        setSession(null); setSessionState(null);
      } finally { setLoading(false); }
    };
    init();
  }, []);

  const login = async (username, password, role) => {
    const { data } = await api.post('/auth/login', { username, password, role });
    const next = { access: data.access, refresh: data.refresh, user: data.user };
    setSession(next); setSessionState(next);
    return next.user;
  };

  const logout = async () => {
    const s = getSession();
    try { if (s?.refresh) await api.post('/auth/logout', { refresh: s.refresh }); } catch {}
    setSession(null); setSessionState(null);
  };

  const refreshProfile = async () => {
    const { data } = await api.get('/auth/profile');
    const s = getSession();
    const next = { ...(s||{}), user: data };
    setSession(next); setSessionState(next);
    return data;
  };

  return <AuthContext.Provider value={{ session, user: session?.user || null, loading, login, logout, refreshProfile, isAdmin: session?.user?.role === 'admin' }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
