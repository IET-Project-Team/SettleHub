import { createContext, useContext, useCallback, useEffect, useState } from 'react';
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
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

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
      .catch(error => {
        if (controller.signal.aborted) return;
        if (error.response?.status === 401) expire();
        else setFailed(true);
      })
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => {
      controller.abort();
      channel?.close();
      window.removeEventListener('settlehub:expired', expire);
    };
  }, [attempt]);

  useEffect(() => {
    if (!session) return;
    const timeout = setTimeout(() => setSession(null), Math.max(0, session.expiresAt - Date.now()));
    return () => clearTimeout(timeout);
  }, [session]);

  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    if (data.adminCodeRequired) return data;
    setFailed(false);
    setSession(data);
    notifyTabs();
    return data.user;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setSession(null);
    notifyTabs();
  };

  const updateStoredUser = useCallback(patch => setSession(prev => prev && ({
    ...prev, user: { ...prev.user, ...patch },
  })), []);

  if (failed && !session && ['/profile', '/dashboard', '/change-password', '/settings', '/admin/providers'].includes(window.location.pathname)) {
    return <div className="container page-section" role="alert">
      <p>We couldn’t load your account. Check your connection and try again.</p>
      <button className="btn btn-primary" onClick={() => {
        setChecking(true); setFailed(false); setAttempt(n => n + 1);
      }}>Retry profile</button>
    </div>;
  }
  if (checking) return <div className="container profile-loading" role="status"><p>Checking your session…</p><div /><div /></div>;

  return (
    <AuthContext.Provider value={{
      user: session?.user, expiresAt: session?.expiresAt, isAuthenticated: Boolean(session),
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
