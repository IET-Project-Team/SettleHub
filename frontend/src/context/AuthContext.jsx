import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

// Remove the previous version's browser-readable credentials during migration.
try {
  localStorage.removeItem('settlehub_token');
  localStorage.removeItem('settlehub_user');
} catch { /* Storage is disabled. Authentication uses an HttpOnly cookie. */ }

const tabId = crypto.randomUUID();

function notifyTabs() {
  if (!window.BroadcastChannel) return;
  const channel = new BroadcastChannel('settlehub-auth');
  channel.postMessage(tabId);
  channel.close();
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const expire = () => setSession(null);
    const channel = window.BroadcastChannel && new BroadcastChannel('settlehub-auth');
    if (channel) channel.onmessage = event => {
      if (event.data !== tabId) window.location.reload();
    };
    window.addEventListener('settlehub:expired', expire);
    api.get('/profile/me', { signal: controller.signal })
      .then(({ data, headers }) => {
        setSession({ user: { ...data, id: data.userId }, expiresAt: Date.parse(headers['x-session-expires']) });
      })
      .catch(() => { if (!controller.signal.aborted) expire(); })
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => {
      controller.abort();
      channel?.close();
      window.removeEventListener('settlehub:expired', expire);
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    const timeout = setTimeout(() => setSession(null), Math.max(0, session.expiresAt - Date.now()));
    return () => clearTimeout(timeout);
  }, [session]);

  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    if (data.adminCodeRequired) return data;
    setSession(data);
    notifyTabs();
    return data.user;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setSession(null);
    notifyTabs();
  };

  const updateStoredUser = patch => setSession(prev => prev && ({
    ...prev, user: { ...prev.user, ...patch },
  }));

  if (checking) return <p className="container muted" role="status">Checking your session…</p>;

  return (
    <AuthContext.Provider value={{
      user: session?.user, isAuthenticated: Boolean(session),
      login: (email, password, code) => authenticate('/auth/login', { email, password, code }),
      register: payload => api.post('/auth/register', payload),
      clearSession: () => { setSession(null); notifyTabs(); },
      logout, updateStoredUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
