import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '../api/client';

interface AuthContextValue {
  isAdmin: boolean;
  username: string | null;
  checking: boolean;
  loginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('pjczz-auth-token');
    if (!token) {
      setChecking(false);
      return;
    }
    authApi
      .me()
      .then((res) => {
        if (res.authenticated && res.username) {
          setIsAdmin(true);
          setUsername(res.username);
        } else {
          localStorage.removeItem('pjczz-auth-token');
        }
      })
      .catch(() => {
        localStorage.removeItem('pjczz-auth-token');
      })
      .finally(() => setChecking(false));
  }, []);

  const login = async (user: string, pass: string) => {
    const res = await authApi.login(user, pass);
    localStorage.setItem('pjczz-auth-token', res.token);
    setIsAdmin(true);
    setUsername(res.username);
    setLoginModalOpen(false);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem('pjczz-auth-token');
    setIsAdmin(false);
    setUsername(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAdmin,
        username,
        checking,
        loginModalOpen,
        openLoginModal: () => setLoginModalOpen(true),
        closeLoginModal: () => setLoginModalOpen(false),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
