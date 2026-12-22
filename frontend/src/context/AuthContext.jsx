import { createContext, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, TOKEN_STORAGE_KEY } from '@/api/client';

const AUTH_STORAGE_KEY = 'paw2_auth_user';
const AuthContext = createContext(null);

function loadSessionUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken);
  const [user, setUser] = useState(loadSessionUser);
  const [checking, setChecking] = useState(Boolean(getStoredToken()));

  const saveSession = (nextToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const clearSession = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setToken('');
    setUser(null);
  };

  // Verifikasi token saat aplikasi dibuka
  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setChecking(false);
      return;
    }

    api
      .me()
      .then((res) => {
        if (res?.user) {
          saveSession(existingToken, res.user);
        } else {
          clearSession();
        }
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => {
        setChecking(false);
      });
  }, []);

  const login = async (email, password, expectedRole) => {
    try {
      const res = await api.login({ email, password });

      if (expectedRole && res.user.role !== expectedRole) {
        return {
          ok: false,
          message: `Akun ini terdaftar sebagai "${res.user.role}", silakan login di tab yang sesuai.`,
        };
      }

      saveSession(res.token, res.user);
      return { ok: true, user: res.user, token: res.token };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const register = async (payload) => {
    try {
      const res = await api.register(payload);
      return { ok: true, user: res.user, token: res.token };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        checking,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
