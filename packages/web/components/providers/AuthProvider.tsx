'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Me } from '@careerpilot/shared';
import { api } from '@/lib/api';

interface AuthContextValue {
  /** undefined 表示還在確認登入狀態 */
  user: Me | null | undefined;
  setUser: (user: Me | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Me | null>();

  useEffect(() => {
    api
      .session()
      .then((session) => setUser(session.user))
      // 只影響導覽列顯示；真正需要登入的頁面會各自向後端驗證
      .catch(() => setUser(null));
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    // 整頁重新載入，清掉登入期間快取在瀏覽器的內容
    window.location.assign('/');
  }, []);

  const value = useMemo(() => ({ user, setUser, logout }), [user, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
