import React, { createContext, useContext, useEffect, useState } from 'react';
import { loadSession, clearSession, type SessionData } from './pinAuth';
import type { UserRole } from '@/constants/enums';

interface AuthContextValue {
  user: SessionData | null;
  role: UserRole | null;
  isLoading: boolean;
  setUser: (session: SessionData | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: null,
  isLoading: true,
  setUser: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSession().then((session) => {
      setUserState(session);
      setIsLoading(false);
    });
  }, []);

  function setUser(session: SessionData | null) {
    setUserState(session);
  }

  async function logout() {
    await clearSession();
    setUserState(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, role: user?.role ?? null, isLoading, setUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
