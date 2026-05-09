'use client';

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import type { User } from '@careerpilot/shared';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children, initialUser }: { children: ReactNode; initialUser?: User | null }) {
  const [user, setUser] = useState<User | null>(initialUser ?? null);
  const fetchedRef = useRef(false);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'DELETE' });
    setUser(null);
    window.location.assign('/login');
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const res = await fetch('/api/users/profile');
      if (res.ok) {
        const data = (await res.json()) as User;
        setUser(data);
      }
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    if (fetchedRef.current || user) return;
    fetchedRef.current = true;
    void refreshProfile();
  }, [refreshProfile, user]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, setUser, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
