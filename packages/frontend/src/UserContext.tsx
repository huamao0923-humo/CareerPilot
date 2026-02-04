// src/context/UserContext.tsx
import { createContext, useState, useContext } from 'react';
import type { ReactNode } from 'react';

// 1. 定義使用者資料的型別 (TypeScript 專用)
interface User {
  id: number;
  email: string;
  nickname: string;
  t_coins: number; // 💰 這裡就是錢！
  jobTitle?: string;
}

// 2. 定義 Context 的功能型別
interface UserContextType {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  login: (userData: User, token: string) => void;
  logout: () => void;
  updateCoins: (newBalance: number) => void;
}

// 建立 Context
const UserContext = createContext<UserContextType | undefined>(undefined);

// 3. Provider 元件 (包在最外層)
export const UserProvider = ({ children }: { children: ReactNode }) => {
  // 初始化時，嘗試從 localStorage 讀取舊資料 (這樣重新整理才不會被登出)
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  // 登入功能
  const login = (userData: User, accessToken: string) => {
    setUser(userData);
    setToken(accessToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', accessToken);
  };

  // 登出功能
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  // 更新 T 幣功能 (當看文章扣款後呼叫)
  const updateCoins = (newBalance: number) => {
    if (user) {
      const updatedUser = { ...user, t_coins: newBalance };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <UserContext.Provider value={{ user, token, isLoggedIn: !!user, login, logout, updateCoins }}>
      {children}
    </UserContext.Provider>
  );
};

// 4. 自定義 Hook (讓其他元件方便使用)
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser 必須在 UserProvider 內部使用');
  }
  return context;
};