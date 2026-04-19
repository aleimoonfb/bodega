import React, { createContext, useContext, useEffect, useState } from 'react';
import { loadSession, clearSession, type SessionData } from './pinAuth';
import { syncDatabase } from '@/db/sync';
import database from '@/db';
import type User from '@/db/models/User';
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
    bootstrapAuth();
  }, []);

  async function bootstrapAuth() {
    try {
      // 1. Try to restore session from SecureStore
      const session = await loadSession();

      if (session) {
        // 2. Verify the user still exists in local DB
        try {
          const localUser = await database.get<User>('users').find(session.userId);
          if (localUser) {
            console.log('[Auth] Session restored for:', session.name);
            setUserState(session);
            setIsLoading(false);

            // Sync in background (non-blocking)
            syncDatabase().catch((err) =>
              console.warn('[Auth] Background sync failed:', err?.message),
            );
            return;
          }
        } catch {
          // User not found locally — might need sync first
          console.log('[Auth] Session user not found locally, attempting sync…');
        }

        // 3. Try sync to get fresh data, then re-verify
        try {
          await syncDatabase();
          const localUser = await database.get<User>('users').find(session.userId);
          if (localUser) {
            console.log('[Auth] Session restored after sync for:', session.name);
            setUserState(session);
            setIsLoading(false);
            return;
          }
        } catch (syncErr: any) {
          console.warn('[Auth] Sync failed during bootstrap:', syncErr?.message);
        }

        // 4. Session invalid — clear it
        console.log('[Auth] Stored session is invalid, clearing…');
        await clearSession();
      }
    } catch (err: any) {
      console.warn('[Auth] Bootstrap error:', err?.message);
    }

    setUserState(null);
    setIsLoading(false);
  }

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
